// PreToolUse hook: denies recursive forced deletes (rm -rf) and force pushes
// (git push --force). It splits the command into shell words, so quoted text
// such as a commit message that mentions "rm -rf" is not blocked.
// It is a guard against accidents, not a sandbox: variables, aliases and the
// contents of scripts are not resolved.
import { readFileSync } from "node:fs";

const SHELL = /^(ba|z|da|k)?sh$/;
const SHELL_IN_LINE = /(^|[\s|;&(/])(ba|z|da|k)?sh(?=[\s<]|$)/;
// Words that run the command found later in their arguments.
const WRAPPERS = new Set(
  "sudo doas env command builtin exec time nohup nice timeout xargs find if then else elif while until do ! {".split(" "),
);
const GIT_OPTIONS_WITH_VALUE = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path", "--config-env"]);

const baseName = (word) => word.slice(word.lastIndexOf("/") + 1);

/** Drop heredoc bodies (they are data), unless the line feeds them to a shell. */
function stripHeredocs(source) {
  const kept = [];
  const lines = source.split("\n");
  for (let i = 0; i < lines.length; i++) {
    kept.push(lines[i]);
    const match = lines[i].match(/(?<!<)<<(-?)\s*(['"\\]?)([\w.-]+)/);
    if (!match || SHELL_IN_LINE.test(lines[i])) continue;
    const end = lines.findIndex(
      (line, j) => j > i && (match[1] ? line.replace(/^\t+/, "") : line) === match[3],
    );
    if (end !== -1) i = end;
  }
  return kept.join("\n");
}

/** Index of the ")" that closes a "$(" whose body starts at `start`. */
function closingParen(source, start) {
  let depth = 1;
  let quote = "";
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (c === "\\" && quote !== "'") i++;
    else if (quote) quote = c === quote ? "" : quote;
    else if (c === "'" || c === '"') quote = c;
    else if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return i;
  }
  return source.length;
}

/** Split into simple commands (arrays of words) plus nested $(…) and `…` sources. */
function parse(source) {
  const commands = [];
  const nested = [];
  let words = [];
  let word = null;
  let quote = "";

  const endWord = () => {
    if (word !== null) words.push(word);
    word = null;
  };
  const endCommand = () => {
    endWord();
    if (words.length) commands.push(words);
    words = [];
  };

  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quote === "'") {
      if (c === "'") quote = "";
      else word += c;
    } else if (c === "\\") {
      i++;
      if (source[i] !== "\n") word = (word ?? "") + (source[i] ?? "");
    } else if (c === "$" && source[i + 1] === "(") {
      const end = closingParen(source, i + 2);
      nested.push(source.slice(i + 2, end));
      word = (word ?? "") + "$()";
      i = end;
    } else if (c === "`") {
      const close = source.indexOf("`", i + 1);
      const end = close === -1 ? source.length : close;
      nested.push(source.slice(i + 1, end));
      word = (word ?? "") + "$()";
      i = end;
    } else if (quote) {
      if (c === quote) quote = "";
      else word += c;
    } else if (c === "'" || c === '"') {
      quote = c;
      word ??= "";
    } else if (c === "#" && word === null) {
      while (i + 1 < source.length && source[i + 1] !== "\n") i++;
    } else if (/[;&|()\n]/.test(c)) {
      endCommand();
    } else if (/\s/.test(c)) {
      endWord();
    } else {
      word = (word ?? "") + c;
    }
  }
  endCommand();
  return { commands, nested };
}

function checkRm(args) {
  let recursive = false;
  let force = false;
  for (const arg of args) {
    if (arg === "--") break;
    if (arg.startsWith("--")) {
      recursive ||= arg.startsWith("--r");
      force ||= arg.startsWith("--f");
    } else if (arg.startsWith("-")) {
      recursive ||= /r/i.test(arg);
      force ||= arg.includes("f");
    }
  }
  return recursive && force
    ? "Blocked: rm with both recursive and force flags (rm -rf). Ask the user to run it themselves if it is really needed."
    : null;
}

function checkGit(args) {
  let i = 0;
  while (i < args.length && args[i].startsWith("-")) i += GIT_OPTIONS_WITH_VALUE.has(args[i]) ? 2 : 1;
  if (args[i] !== "push") return null;
  const pushArgs = args.slice(i + 1);
  const forced = pushArgs.some((arg, j) => {
    if (["-o", "--push-option"].includes(pushArgs[j - 1])) return false;
    return (
      /^--for/.test(arg) || // --force, --force-with-lease, --force-if-includes
      arg === "--mirror" || // force-updates every ref
      /^-[a-np-zA-Z0-9]*f/.test(arg) || // -f, -uf (but not the value in -ofoo)
      /^\+./.test(arg) // +refspec
    );
  });
  return forced
    ? "Blocked: force push (--force, -f, --force-with-lease, --mirror or a +refspec). Ask the user to run it themselves if it is really needed."
    : null;
}

function checkWords(words) {
  let start = 0;
  while (/^\w+=/.test(words[start] ?? "")) start++;
  if (start === words.length) return null;

  const name = baseName(words[start]);
  const args = words.slice(start + 1);
  if (name === "rm") return checkRm(args);
  if (name === "git") return checkGit(args);
  if (name === "eval") return check(args.join(" "));
  if (SHELL.test(name)) {
    const flag = args.findIndex((arg) => /^-[a-z]*c[a-z]*$/.test(arg));
    return flag === -1 ? null : check(args[flag + 1] ?? "");
  }
  if (WRAPPERS.has(name)) {
    for (let i = 0; i < args.length; i++) {
      const inner = baseName(args[i]);
      if (inner === "rm" || inner === "git" || inner === "eval" || SHELL.test(inner)) {
        const reason = checkWords(args.slice(i));
        if (reason) return reason;
      }
    }
  }
  return null;
}

function check(source) {
  const { commands, nested } = parse(stripHeredocs(source));
  for (const words of commands) {
    const reason = checkWords(words);
    if (reason) return reason;
  }
  for (const inner of nested) {
    const reason = check(inner);
    if (reason) return reason;
  }
  return null;
}

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const reason = check(String(input.tool_input?.command ?? ""));
  if (reason) {
    console.log(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason: reason,
        },
      }),
    );
  }
} catch (error) {
  // Exit code 2 blocks the call: a broken guard should be noticed, not skipped.
  console.error(`block-dangerous hook failed: ${error.message}`);
  process.exit(2);
}
