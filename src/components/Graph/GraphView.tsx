import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationNodeDatum,
} from "d3-force";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  FaCompressArrowsAlt,
  FaMinus,
  FaPause,
  FaPlay,
  FaPlus,
} from "react-icons/fa";

import { graph, neighbors, type GraphNode } from "~/data/typed/graph";
import { cn } from "~/utils/utils";

import { Button } from "../ui/button";
import { decorativeStyles, nodeStyles } from "./nodeStyle";
import { DRIFT, useGraphMotion } from "./useGraphMotion";

export interface SimNode extends GraphNode, SimulationNodeDatum {
  x: number;
  y: number;
  radius: number;
}

export interface SimLink {
  source: SimNode;
  target: SimNode;
}

const LAYOUT_TICKS = 300;
const PADDING = 36;
const FONT_SIZE = 12;
const LABEL_LENGTH = 28;
const MAX_ZOOM = 5;
/** Names shown at the same time on phones, unless zoomed in. */
const MAX_LABELS_ON_PHONES = 12;
/** Pixels the pointer can move and still count as a click. */
const CLICK_TOLERANCE = 5;

/** Solid, so the nodes behind the buttons don't show through. */
const controlStyle = "bg-zinc-800 hover:bg-zinc-700";

const getDegree = (id: string) => neighbors.get(id)?.size ?? 0;

/** Places the nodes; `aspect` (width / height) spreads them to fill the available space. */
const createLayout = (aspect: number) => {
  const nodes: SimNode[] = graph.nodes.map((node) => ({
    ...node,
    x: 0,
    y: 0,
    radius:
      (node.kind === "technology" ? 3 : 5) + 1.5 * Math.sqrt(getDegree(node.id)),
  }));
  // d3 only picks the initial positions of nodes without coordinates
  nodes.forEach((node, index) => {
    const angle = index * 2.4;
    const distance = 12 * Math.sqrt(index);
    node.x = distance * Math.cos(angle) * aspect;
    node.y = distance * Math.sin(angle);
  });
  const links = graph.links.map((link) => ({ ...link }));

  const simulation = forceSimulation<SimNode>(nodes)
    .force(
      "link",
      forceLink<SimNode, { source: string; target: string }>(links)
        .id((node) => node.id)
        .distance(55),
    )
    .force("charge", forceManyBody().strength(-190).distanceMax(400))
    .force("collide", forceCollide<SimNode>((node) => node.radius + 8))
    .force("x", forceX(0).strength(0.07 / Math.max(aspect, 0.6)))
    .force("y", forceY(0).strength(0.07 * Math.max(aspect, 0.6)))
    .stop()
    .tick(LAYOUT_TICKS);

  // forceLink replaces the ids with the nodes
  return { nodes, links: links as unknown as SimLink[], simulation };
};

interface Point {
  x: number;
  y: number;
}

interface View {
  scale: number;
  x: number;
  y: number;
}

const fitView = (
  nodes: SimNode[],
  width: number,
  height: number,
  centered: boolean,
): View => {
  const xs = nodes.map((node) => node.x);
  const ys = nodes.map((node) => node.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(
    (width - PADDING * 2) / (right - left),
    (height - PADDING * 2) / (bottom - top),
  );
  return {
    scale,
    x: width / 2 - ((left + right) / 2) * scale,
    // At the top, so there is no gap below the search when the width is the limit
    y: centered
      ? height / 2 - ((top + bottom) / 2) * scale
      : PADDING - top * scale,
  };
};

const shorten = (label: string) =>
  label.length > LABEL_LENGTH ? `${label.slice(0, LABEL_LENGTH - 1)}…` : label;

/**
 * A circle, drawn as a very short line with round ends. Firefox moves circles in steps of a
 * quarter of a pixel, which looks like jumping at this speed, but it moves lines smoothly.
 */
const Dot = ({
  x,
  y,
  radius,
  color,
}: {
  x: number;
  y: number;
  radius: number;
  color: string;
}) => (
  <path
    d={`M${x - 0.005} ${y}h0.01`}
    stroke={color}
    strokeWidth={radius * 2}
    strokeLinecap="round"
  />
);

export const GraphView = ({
  width,
  height,
  matches = null,
  selected = null,
  onSelect,
  decorative = false,
  aspect = Math.round((width / height) * 4) / 4,
}: {
  width: number;
  height: number;
  /** Relevance (0 to 1) of the nodes that match the search, or null without a search */
  matches?: Map<string, number> | null;
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  /** Only shows the shape: no names, zoom or controls, but the nodes can be dragged */
  decorative?: boolean;
  /** Width / height of the layout. By default, the one of the available space */
  aspect?: number;
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // Null while the whole graph is shown
  const [customView, setCustomView] = useState<View | null>(null);
  const [, setFrame] = useState(0);

  const { nodes, links, simulation } = useMemo(
    () => createLayout(aspect),
    [aspect],
  );
  const fitted = useMemo(
    () => fitView(nodes, width, height, decorative),
    [nodes, width, height, decorative],
  );
  const view = customView ?? fitted;

  useEffect(() => setCustomView(null), [fitted]);

  const { getOffset, playing, setPlaying } = useGraphMotion({
    svgRef,
    nodes,
    links,
    view,
    center: { x: width / 2, y: height / 2 },
  });

  useEffect(() => {
    const sim: Simulation<SimNode, undefined> = simulation;
    sim.on("tick", () => setFrame((frame) => frame + 1));
    return () => {
      sim.on("tick", null).stop();
    };
  }, [simulation]);

  /** Zooms around a point, which can also move (`from` -> `to`) while pinching. */
  const zoomAt = (factor: number, to: Point, from: Point = to) =>
    setCustomView((current) => {
      const previous = current ?? fitted;
      const scale = Math.min(
        Math.max(previous.scale * factor, fitted.scale),
        fitted.scale * MAX_ZOOM,
      );
      if (scale === fitted.scale) return null;
      const ratio = scale / previous.scale;
      return {
        scale,
        x: to.x - (from.x - previous.x) * ratio,
        y: to.y - (from.y - previous.y) * ratio,
      };
    });

  const pinch = useRef<{ distance: number; center: Point } | null>(null);
  const gestureScale = useRef(1);

  // React can't stop the browser from handling these events, so they're added by hand
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || decorative) return;

    const toLocal = (e: { clientX: number; clientY: number }): Point => {
      const box = svg.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };

    // Pinching a trackpad is a wheel event with ctrlKey. The plain wheel scrolls the page.
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY / 200), toLocal(e));
    };

    // Two fingers on a touch screen
    const readPinch = (e: TouchEvent) => {
      const [first, second] = [e.touches[0], e.touches[1]];
      if (e.touches.length !== 2 || !first || !second) return null;
      const [a, b] = [toLocal(first), toLocal(second)];
      return {
        distance: Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1),
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      };
    };
    const onTouchStart = (e: TouchEvent) => {
      pinch.current = readPinch(e);
      if (!pinch.current) return;
      e.preventDefault();
      // The first finger may have started dragging
      releaseDrag();
    };
    const onTouchMove = (e: TouchEvent) => {
      const previous = pinch.current;
      const next = readPinch(e);
      if (!previous || !next) return;
      e.preventDefault();
      pinch.current = next;
      zoomAt(next.distance / previous.distance, next.center, previous.center);
    };
    const onTouchEnd = (e: TouchEvent) => {
      pinch.current = readPinch(e);
    };

    // Safari has its own events for trackpads. It also sends them for touches, handled above.
    const onGesture = (event: Event) => {
      event.preventDefault();
      const e = event as MouseEvent & { scale: number };
      if (e.type === "gesturechange" && !pinch.current) {
        zoomAt(e.scale / gestureScale.current, toLocal(e));
      }
      gestureScale.current = e.type === "gesturechange" ? e.scale : 1;
    };

    const listeners: [string, (e: never) => void][] = [
      ["wheel", onWheel],
      ["touchstart", onTouchStart],
      ["touchmove", onTouchMove],
      ["touchend", onTouchEnd],
      ["touchcancel", onTouchEnd],
      ["gesturestart", onGesture],
      ["gesturechange", onGesture],
      ["gestureend", onGesture],
    ];
    for (const [name, listener] of listeners) {
      svg.addEventListener(name, listener as EventListener, { passive: false });
    }
    return () => {
      for (const [name, listener] of listeners) {
        svg.removeEventListener(name, listener as EventListener);
      }
    };
  });

  const drag = useRef<{
    pointer: number;
    node: SimNode | null;
    startX: number;
    startY: number;
    view: View;
    moved: boolean;
  } | null>(null);

  const onPointerDown = (
    e: PointerEvent<SVGElement>,
    node: SimNode | null,
  ) => {
    if (e.button !== 0 || drag.current || pinch.current) return;
    if (decorative && !node) return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    drag.current = {
      pointer: e.pointerId,
      node,
      startX: e.clientX,
      startY: e.clientY,
      view,
      moved: false,
    };
  };

  const onPointerMove = (e: PointerEvent<SVGElement>) => {
    const current = drag.current;
    if (current?.pointer !== e.pointerId) return;
    const dx = e.clientX - current.startX;
    const dy = e.clientY - current.startY;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < CLICK_TOLERANCE) return;
      current.moved = true;
      if (current.node) simulation.alphaTarget(0.3).restart();
    }
    if (current.node) {
      const box = e.currentTarget.getBoundingClientRect();
      current.node.fx = (e.clientX - box.left - view.x) / view.scale;
      current.node.fy = (e.clientY - box.top - view.y) / view.scale;
    } else {
      setCustomView({
        ...current.view,
        x: current.view.x + dx,
        y: current.view.y + dy,
      });
    }
  };

  const releaseDrag = () => {
    const node = drag.current?.node;
    drag.current = null;
    if (!node) return;
    node.fx = null;
    node.fy = null;
    simulation.alphaTarget(0);
  };

  const endDrag = (e: PointerEvent<SVGElement>, cancelled: boolean) => {
    const current = drag.current;
    if (current?.pointer !== e.pointerId) return;
    releaseDrag();
    if (!current.moved && !cancelled) onSelect?.(current.node?.id ?? null);
  };

  const focus = hovered ?? selected;
  const related = focus ? neighbors.get(focus) : undefined;

  /** From 0 (faded) to 1 (highlighted) */
  const getEmphasis = (id: string) => {
    if (focus) return id === focus || related?.has(id) ? 1 : 0;
    if (matches) return matches.get(id) ?? 0;
    return 1;
  };
  const isFiltered = Boolean(focus ?? matches);

  const toScreen = (node: SimNode) => ({
    x: node.x * view.scale + view.x,
    y: node.y * view.scale + view.y,
  });
  const getTransform = (node: SimNode) => {
    const offset = getOffset(node);
    return `translate(${offset.x} ${offset.y})`;
  };
  const radiusScale = Math.min(Math.max(view.scale, 0.55), 1.6);
  const zoomedIn = view.scale > fitted.scale * 1.4;

  // Show as many names as fit without overlapping, starting with the most relevant ones
  const labels: { node: SimNode; text: string; x: number; y: number }[] = [];
  const taken: { x: number; y: number; w: number }[] = [];
  const byPriority = nodes
    .filter((node) =>
      isFiltered
        ? getEmphasis(node.id) > 0
        : zoomedIn || node.kind !== "technology" || getDegree(node.id) > 2,
    )
    .map((node) => ({
      node,
      priority:
        (node.id === focus ? 1000 : 0) +
        (focus ? 0 : 100 * (matches?.get(node.id) ?? 0)) +
        getDegree(node.id) +
        (node.kind === "experience" ? 6 : 0),
    }))
    .sort((a, b) => b.priority - a.priority);
  const maxLabels = width < 560 && !zoomedIn ? MAX_LABELS_ON_PHONES : Infinity;
  for (const { node } of decorative ? [] : byPriority) {
    if (labels.length >= maxLabels) break;
    const text = shorten(node.id);
    const w = text.length * FONT_SIZE * 0.56 + 6;
    const at = toScreen(node);
    // Keep the names inside the graph
    const x =
      at.x < 0 || at.x > width
        ? at.x
        : Math.min(Math.max(at.x, w / 2 + DRIFT), width - w / 2 - DRIFT);
    const y = at.y + node.radius * radiusScale + FONT_SIZE + 1;
    const overlaps = taken.some(
      (other) =>
        Math.abs(other.x - x) < (other.w + w) / 2 &&
        Math.abs(other.y - y) < FONT_SIZE + 3,
    );
    if (overlaps) continue;
    taken.push({ x, y, w });
    labels.push({ node, text, x, y });
  }

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        // The same information is available as buttons in the search results and details
        aria-hidden
        className={cn(
          "block select-none",
          decorative
            ? "overflow-visible"
            : "cursor-grab active:cursor-grabbing",
          // Only the zoomed graph reaches the edges, so fade it out there
          customView && "mask-x-from-88% mask-y-from-88%",
        )}
        // While the whole graph is visible, dragging with a finger scrolls the page
        style={{ touchAction: customView ? "none" : "pan-y" }}
        onPointerDown={(e) => onPointerDown(e, null)}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
      >
        {links.map((link) => {
          const from = toScreen(link.source);
          const to = toScreen(link.target);
          const fromOffset = getOffset(link.source);
          const toOffset = getOffset(link.target);
          const active = focus
            ? link.source.id === focus || link.target.id === focus
            : matches
              ? matches.has(link.source.id) && matches.has(link.target.id)
              : false;
          return (
            <line
              key={`${link.source.id}|${link.target.id}`}
              x1={from.x + fromOffset.x}
              y1={from.y + fromOffset.y}
              x2={to.x + toOffset.x}
              y2={to.y + toOffset.y}
              stroke={active ? "#d4d4d8" : "#52525b"}
              strokeWidth={active ? 1.5 : 1}
              strokeOpacity={active ? 0.9 : isFiltered ? 0.15 : 0.5}
            />
          );
        })}
        {nodes.map((node) => {
          const { x, y } = toScreen(node);
          const emphasis = getEmphasis(node.id);
          const relevance = focus ? undefined : matches?.get(node.id);
          const radius = node.radius * radiusScale;
          const { fill, stroke } = (decorative ? decorativeStyles : nodeStyles)[
            node.kind
          ];
          return (
            <g
              key={node.id}
              data-node={decorative ? undefined : node.id}
              data-moves={node.index}
              transform={getTransform(node)}
              className={
                decorative
                  ? "cursor-grab active:cursor-grabbing"
                  : "cursor-pointer"
              }
              onPointerDown={(e) => onPointerDown(e, node)}
              onPointerEnter={(e) =>
                e.pointerType === "mouse" &&
                !decorative &&
                !drag.current &&
                setHovered(node.id)
              }
              onPointerLeave={() => setHovered(null)}
            >
              {/* Larger than the node, so small ones are easy to click */}
              <circle cx={x} cy={y} r={Math.max(radius, 11)} fill="transparent" />
              {(relevance !== undefined || node.id === focus) && (
                <circle
                  cx={x}
                  cy={y}
                  r={radius + 3 + 4 * (relevance ?? 0.5)}
                  fill="#fca311"
                  fillOpacity={0.2 + 0.4 * (relevance ?? 0.5)}
                />
              )}
              <g opacity={emphasis > 0 ? undefined : 0.2}>
                {node.kind === "concept" ? (
                  <>
                    <Dot x={x} y={y} radius={radius + 1} color={stroke} />
                    <Dot x={x} y={y} radius={radius - 1} color={fill} />
                  </>
                ) : (
                  <Dot x={x} y={y} radius={radius} color={fill} />
                )}
              </g>
            </g>
          );
        })}
        {labels.map(({ node, text, x, y }) => (
          <g
            key={node.id}
            data-moves={node.index}
            transform={getTransform(node)}
          >
            <text
              // Browsers move straight text one whole pixel at a time, which looks like shaking.
              // This tilt is too small to see, and lets it move smoothly.
              transform={`rotate(0.1 ${x} ${y})`}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize={FONT_SIZE}
              fontWeight={node.id === focus || matches?.get(node.id) === 1 ? 700 : 400}
              fill={node.kind === "technology" ? "#d4d4d8" : "#ffffff"}
              stroke="#0f0f0f"
              strokeWidth={3}
              paintOrder="stroke"
              pointerEvents="none"
            >
              {text}
            </text>
          </g>
        ))}
      </svg>
      {!decorative && (
        <div className="absolute bottom-2 right-2 flex flex-col gap-1">
          <Button
            variant="secondary"
            size="icon"
            className={controlStyle}
            aria-label={playing ? "Pause movement" : "Play movement"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <FaPause /> : <FaPlay />}
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className={controlStyle}
            aria-label="Zoom in"
            onClick={() => zoomAt(1.5, { x: width / 2, y: height / 2 })}
          >
            <FaPlus />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className={controlStyle}
            aria-label="Zoom out"
            onClick={() => zoomAt(1 / 1.5, { x: width / 2, y: height / 2 })}
          >
            <FaMinus />
          </Button>
          {customView && (
            <Button
              variant="secondary"
              size="icon"
              className={controlStyle}
              aria-label="Show the whole graph"
              onClick={() => setCustomView(null)}
            >
              <FaCompressArrowsAlt />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
