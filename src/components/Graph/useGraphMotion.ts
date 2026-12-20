import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import { type SimLink, type SimNode } from "./GraphView";

const INTRO_MS = 1400;
/** How far the nodes float from their place, in pixels. */
export const DRIFT = 5;

const easeOut = (progress: number) => 1 - Math.pow(1 - progress, 4);

interface Point {
  x: number;
  y: number;
}

/**
 * Opens the graph from its center when it's first seen, and then keeps the nodes floating.
 *
 * It changes the SVG directly instead of rendering on every frame. The movement is an offset
 * from the real position of each node, so it doesn't affect the layout or which names fit.
 */
export const useGraphMotion = ({
  svgRef,
  nodes,
  links,
  view,
  center,
}: {
  svgRef: RefObject<SVGSVGElement | null>;
  nodes: SimNode[];
  links: SimLink[];
  view: { scale: number; x: number; y: number };
  center: Point;
}) => {
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [visible, setVisible] = useState(false);
  // Milliseconds each movement has been running for; they stop while paused or off screen
  const clock = useRef({ intro: playing ? 0 : INTRO_MS, drift: 0 });

  const latest = useRef({ nodes, links, view, center });
  latest.current = { nodes, links, view, center };

  const getOffset = useCallback((node: SimNode): Point => {
    const { view, center } = latest.current;
    const { intro, drift } = clock.current;
    const closed = 1 - easeOut(Math.min(intro / INTRO_MS, 1));
    const seconds = drift / 1000;
    // Every node gets its own rhythm, so they don't move together
    const phase = (node.index ?? 0) * 2.4;
    const speed = 0.25 + ((node.index ?? 0) % 7) * 0.03;
    // The drift grows from zero, so it starts without a jump
    const size = DRIFT * Math.min(seconds / 2, 1);
    return {
      x:
        (center.x - (node.x * view.scale + view.x)) * closed +
        Math.sin(seconds * speed + phase) * size,
      y:
        (center.y - (node.y * view.scale + view.y)) * closed +
        Math.cos(seconds * speed * 0.8 + phase * 1.7) * size,
    };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { threshold: 0.25 },
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, [svgRef]);

  useEffect(() => {
    if (!visible || !playing) return;

    let previous = performance.now();
    let frame = 0;
    const move = (now: number) => {
      // Skips the time the tab was in the background
      const elapsed = Math.min(now - previous, 50);
      previous = now;
      clock.current.intro += elapsed;
      clock.current.drift += elapsed;

      const svg = svgRef.current;
      if (svg) {
        const { nodes, links, view } = latest.current;
        const offsets = nodes.map(getOffset);
        svg.querySelectorAll<SVGElement>("[data-moves]").forEach((element) => {
          const offset = offsets[Number(element.dataset.moves)];
          if (offset) {
            element.setAttribute(
              "transform",
              `translate(${offset.x} ${offset.y})`,
            );
          }
        });
        // The lines are rendered in the same order as the links
        svg.querySelectorAll("line").forEach((line, index) => {
          const link = links[index];
          if (!link) return;
          const { source, target } = link;
          const from = offsets[source.index ?? 0] ?? { x: 0, y: 0 };
          const to = offsets[target.index ?? 0] ?? { x: 0, y: 0 };
          line.setAttribute("x1", `${source.x * view.scale + view.x + from.x}`);
          line.setAttribute("y1", `${source.y * view.scale + view.y + from.y}`);
          line.setAttribute("x2", `${target.x * view.scale + view.x + to.x}`);
          line.setAttribute("y2", `${target.y * view.scale + view.y + to.y}`);
        });
      }
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [visible, playing, getOffset, svgRef]);

  return { getOffset, playing, setPlaying };
};
