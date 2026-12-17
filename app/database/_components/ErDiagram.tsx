"use client";

import { useEffect, useRef, useState } from "react";
import { secondaryButtonClass } from "../../components/Button";

/**
 * Renders the Mermaid `erDiagram` source in the browser (Mermaid touches `document`, so it is imported lazily).
 * Zoom resizes the SVG, which keeps its viewBox, so the scroll area follows the diagram's real size.
 * If rendering fails, the table reference below the diagram carries the same information.
 */
export default function ErDiagram({ source }: { source: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [natural, setNatural] = useState(0);
  const [fit, setFit] = useState(1);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: {
            fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, Arial, sans-serif",
            primaryColor: "#fef3c6",
            primaryBorderColor: "#ffb900",
            primaryTextColor: "#18181b",
            lineColor: "#71717b",
            tertiaryColor: "#ffffff",
            attributeBackgroundColorOdd: "#ffffff",
            attributeBackgroundColorEven: "#fafafa",
          },
          er: { useMaxWidth: false },
        });
        const { svg } = await mermaid.render("erd-svg", source);
        if (cancelled) return;
        const width = Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(svg)?.[1]) || 1200;
        const f = Math.min(1, ((box.current?.clientWidth ?? width) - 32) / width);
        setNatural(width);
        setFit(f);
        setScale(f);
        setSvg(svg.replace(/ height="[^"]*"/, "").replace("<svg ", '<svg role="img" aria-label="Entity relationship diagram" '));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Mermaid failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [source]);

  const zoom = (d: number) => setScale((s) => (d === 0 ? fit : Math.min(3, Math.max(0.2, s + d))));

  return (
    <div>
      <div className="mb-3 flex justify-end gap-2" role="group" aria-label="Zoom">
        <button type="button" className={secondaryButtonClass} onClick={() => zoom(-0.2)} aria-label="Zoom out">−</button>
        <button type="button" className={secondaryButtonClass} onClick={() => zoom(0)}>Fit</button>
        <button type="button" className={secondaryButtonClass} onClick={() => zoom(0.2)} aria-label="Zoom in">+</button>
      </div>
      <div
        ref={box}
        tabIndex={0}
        aria-label="Entity relationship diagram; the same information is in the tables below"
        className="max-h-[80vh] overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-4"
      >
        {error ? (
          <p className="text-xs text-red-700" role="alert">
            The diagram couldn&apos;t be rendered ({error}). The Mermaid source and the tables below have the same information.
          </p>
        ) : svg ? (
          <div className="[&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-none" style={{ ["--w" as string]: `${Math.round(natural * scale)}px` }}>
            <div className="[&_svg]:!w-[var(--w)]" dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        ) : (
          <p className="text-xs text-zinc-500">Rendering diagram…</p>
        )}
      </div>
    </div>
  );
}
