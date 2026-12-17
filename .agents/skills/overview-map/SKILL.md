---
name: overview-map
description: Maintain the /overview UI flow map (app/overview/flow.ts): screens as nodes, cross-page links as edges, live iframe previews. Use when adding or removing a route, changing a cross-page link, a header/footer link, or when the /overview page or its tables look wrong.
user-invocable: true
---

# overview-map: the hand-maintained UI flow map

`/overview` is drawn from `app/overview/flow.ts`, which nothing generates. Every new route and every new cross-page link must be added there in the same change.

## How the map works (`app/overview/`)

- It uses React Flow (`@xyflow/react` v13, a client component in `_components/UiFlow.tsx`). Every screen is a node, and every link between screens is an edge.
- The map is **hand-maintained** in `app/overview/flow.ts`:
  - `screens` holds the nodes and their fixed `x`/`y` positions.
  - `links` holds the edges. Each has a `kind` (content, action, header, exit, breadcrumb or system; `SiteHeader` is one `shared` node whose `preview` frames only the top 130px of `/`), the component that renders it (`via`), and its `out`/`in` handle sides.
  - **When you add a route or a cross-page link, update this file.**
- Each node side has three handles: `top`, `top-1` and `top-2`, at 50%, 30% and 70% along the side. The other sides work the same way. Use the offsets so parallel edges don't overlap.
- Each node is a **live preview of the real page**: an `<iframe>` of the screen's URL (dynamic routes use `sample`) rendered at 1280×800 and scaled to 0.25. It is `pointer-events-none`, so dragging and zooming still work. Every iframe loads its full page, so keep the node count small. The `/overview` node shows a placeholder instead, because an iframe of itself would nest the map recursively.
- v13 has no `colorMode` prop. `forceColorMode="light"` keeps the canvas light on a dark-mode OS.
- Below the graph are the stats and the screen/link tables (`FlowTables.tsx`). They are server-rendered, so they also work as the accessible version of the map.
