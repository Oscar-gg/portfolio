import { useEffect, useRef, useState } from "react";

import { GraphView } from "./GraphView";

/** The shape of the experience graph, without names. Fills its container. */
export const GraphBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setSize({
        width: Math.floor(entry.contentRect.width),
        height: Math.floor(entry.contentRect.height),
      });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="h-full">
      {size.width > 0 && size.height > 0 && (
        <GraphView
          {...size}
          decorative
          // Same proportions as in ExperienceGraph, so both have the same shape
          aspect={size.width < 640 ? 0.75 : 1.5}
        />
      )}
    </div>
  );
};
