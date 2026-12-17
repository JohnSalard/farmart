"use client";

import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  Handle,
  MarkerType,
  Panel,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Link from "next/link";
import { useMemo, useState } from "react";
import { linkKinds, links, screens, type LinkKind, type Screen, type ScreenKind } from "../flow";

type ScreenNode = Node<Screen & { inbound: number; outbound: number }, "screen">;

const kindStyle: Record<ScreenKind, { label: string; badge: string; ring: string }> = {
  storefront: { label: "Storefront", badge: "bg-amber-100 text-amber-800", ring: "border-amber-400" },
  form: { label: "Form", badge: "bg-sky-50 text-sky-700", ring: "border-sky-700" },
  system: { label: "System", badge: "bg-red-50 text-red-700", ring: "border-red-600" },
  tool: { label: "Dev tool", badge: "bg-zinc-100 text-zinc-600", ring: "border-zinc-300" },
  utility: { label: "Utility", badge: "bg-zinc-100 text-zinc-800", ring: "border-zinc-500" },
  shared: { label: "On every page", badge: "bg-zinc-900 text-white", ring: "border-zinc-900" },
};

const sides: [Position, string][] = [
  [Position.Top, "top"],
  [Position.Right, "right"],
  [Position.Bottom, "bottom"],
  [Position.Left, "left"],
];

/** Three handles per side (50%, 30%, 70%) so parallel edges don't share a path. */
const handles = sides.flatMap(([position, side]) =>
  (
    [
      ["", "50%"],
      ["-1", "30%"],
      ["-2", "70%"],
    ] as const
  ).map(([suffix, at]) => ({
    id: `${side}${suffix}`,
    position,
    style: position === Position.Top || position === Position.Bottom ? { left: at } : { top: at },
  })),
);

/** Each preview renders the real page in a desktop-sized iframe, scaled down to the card width. */
const VIEWPORT = { width: 1280, height: 800 };
const SCALE = 0.25;

function ScreenCard({ data }: NodeProps<ScreenNode>) {
  const k = kindStyle[data.kind];
  const href = data.sample ?? (data.route.startsWith("/") ? data.route : undefined);
  const src = data.preview?.src ?? href;
  const height = data.preview?.height ?? VIEWPORT.height;
  // `/overview` can't preview itself: the iframe would nest the whole map recursively.
  const self = data.id === "overview";
  return (
    <div className={`overflow-hidden rounded-md border-2 bg-white shadow-[0_6px_30px_rgba(0,0,0,0.12)] ${k.ring}`}>
      {handles.map((h) => (
        <Handle key={h.id} id={h.id} type="source" position={h.position} style={h.style} className="!h-1.5 !w-1.5 !min-h-0 !min-w-0 !border-0 !bg-zinc-300" />
      ))}
      <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${k.badge}`}>{k.label}</span>
        <span className="truncate text-xs font-bold text-zinc-900">{data.title}</span>
        <span className="truncate font-mono text-[11px] text-sky-700">{data.route}</span>
        {href && (
          <Link href={href} className="nodrag ml-auto shrink-0 text-xs font-semibold text-sky-700 hover:text-amber-600">
            Open →
          </Link>
        )}
      </div>
      <div
        className="relative overflow-hidden bg-zinc-100"
        style={{ width: VIEWPORT.width * SCALE, height: height * SCALE }}
      >
        {self || !src ? (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-zinc-600">
            <span className="text-2xl" aria-hidden>📍</span>
            You are here
          </div>
        ) : (
          <iframe
            src={src}
            title={`Preview of ${data.title}`}
            loading="lazy"
            tabIndex={-1}
            aria-hidden
            className="pointer-events-none origin-top-left border-0 bg-white"
            style={{ width: VIEWPORT.width, height, transform: `scale(${SCALE})` }}
          />
        )}
      </div>
    </div>
  );
}

const nodeTypes = { screen: ScreenCard };

/** Interactive React Flow map of every screen (nodes) and the links between them (edges). */
export default function UiFlow() {
  const [visible, setVisible] = useState<Record<LinkKind, boolean>>(
    () => Object.fromEntries(linkKinds.map((k) => [k.kind, k.defaultOn])) as Record<LinkKind, boolean>,
  );

  const nodes = useMemo<ScreenNode[]>(
    () =>
      screens.map((s) => ({
        id: s.id,
        type: "screen",
        position: { x: s.x, y: s.y },
        data: {
          ...s,
          inbound: links.filter((l) => l.to === s.id && visible[l.kind]).length,
          outbound: links.filter((l) => l.from === s.id && visible[l.kind]).length,
        },
      })),
    [visible],
  );

  const edges = useMemo<Edge[]>(
    () =>
      links
        .filter((l) => visible[l.kind])
        .map((l) => {
          const style = linkKinds.find((k) => k.kind === l.kind)!;
          return {
            id: l.id,
            source: l.from,
            target: l.to,
            sourceHandle: l.out,
            targetHandle: l.in,
            type: "smoothstep",
            label: l.label,
            labelStyle: { fontSize: 10, fill: "#27272A" },
            labelBgStyle: { fill: "#FFFFFF" },
            labelBgPadding: [4, 2] as [number, number],
            style: { stroke: style.color, strokeWidth: 2, strokeDasharray: style.dashed ? "6 4" : undefined },
            markerEnd: { type: MarkerType.ArrowClosed, color: style.color },
          };
        }),
    [visible],
  );

  return (
    <div className="h-[860px] overflow-hidden rounded-md border border-zinc-200 bg-zinc-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        forceColorMode="light"
        connectionMode={ConnectionMode.Loose}
        nodesConnectable={false}
        edgesFocusable={false}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.3}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} color="#D4D4D8" />
        <Controls position="bottom-left" showInteractive={false} />
        <Panel position="bottom-right">
          <fieldset className="rounded-md border border-zinc-200 bg-white p-3 text-xs shadow-sm">
            <legend className="sr-only">Show links</legend>
            <p aria-hidden className="mb-1 font-semibold text-zinc-900">Show links</p>
            {linkKinds.map((k) => (
              <label key={k.kind} className="flex cursor-pointer items-center gap-2 py-0.5 text-zinc-800">
                <input
                  type="checkbox"
                  checked={visible[k.kind]}
                  onChange={(e) => setVisible((v) => ({ ...v, [k.kind]: e.target.checked }))}
                  className="accent-amber-400"
                />
                <svg width="24" height="6" aria-hidden>
                  <line x1="0" y1="3" x2="24" y2="3" stroke={k.color} strokeWidth="2" strokeDasharray={k.dashed ? "4 3" : undefined} />
                </svg>
                {k.label}
                <span className="text-zinc-500">({links.filter((l) => l.kind === k.kind).length})</span>
              </label>
            ))}
          </fieldset>
        </Panel>
      </ReactFlow>
    </div>
  );
}
