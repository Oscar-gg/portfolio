import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";

import { graph, neighbors, type GraphNode } from "~/data/typed/graph";
import { cn } from "~/utils/utils";

import { GraphView } from "./GraphView";
import { nodeStyles } from "./nodeStyle";
import { searchGraph } from "./searchGraph";

const nodesById = new Map(graph.nodes.map((node) => [node.id, node]));

const KindDot = ({ kind }: { kind: GraphNode["kind"] }) => (
  <span
    aria-hidden
    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border-2"
    style={{
      backgroundColor: nodeStyles[kind].fill,
      borderColor: nodeStyles[kind].stroke,
    }}
  />
);

const NodePill = ({
  id,
  className,
  onClick,
}: {
  id: string;
  className?: string;
  onClick: () => void;
}) => {
  const node = nodesById.get(id);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-row items-center gap-x-2 rounded-full border border-zinc-600 px-3 py-1 text-left text-sm text-white transition-colors hover:bg-zinc-800",
        className,
      )}
    >
      {node && <KindDot kind={node.kind} />}
      {id}
    </button>
  );
};

const PillRow = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-row flex-wrap gap-2">{children}</div>
);

const NodeDetails = ({
  node,
  onSelect,
}: {
  node: GraphNode;
  onSelect: (id: string | null) => void;
}) => {
  const connected = [...(neighbors.get(node.id) ?? [])].sort(
    (a, b) => (neighbors.get(b)?.size ?? 0) - (neighbors.get(a)?.size ?? 0),
  );

  return (
    <div className="relative rounded-lg border border-zinc-700 bg-black p-5 pr-12">
      <button
        type="button"
        aria-label="Close details"
        onClick={() => onSelect(null)}
        className="absolute right-4 top-4 p-1 text-zinc-400 hover:text-white"
      >
        <FaTimes />
      </button>
      <h3 className="flex flex-row items-center gap-x-2 text-xl font-semibold">
        <KindDot kind={node.kind} />
        {node.id}
      </h3>
      <p className="mt-1 text-sm text-zinc-400">
        {[node.type, node.date].filter(Boolean).join(" · ")}
      </p>
      {node.description && <p className="mt-3">{node.description}</p>}
      <p className="mb-2 mt-4 text-sm text-zinc-400">
        Connected to {connected.length}{" "}
        {connected.length === 1 ? "item" : "items"}
      </p>
      <PillRow>
        {connected.map((id) => (
          <NodePill key={id} id={id} onClick={() => onSelect(id)} />
        ))}
      </PillRow>
    </div>
  );
};

export const GraphExplorer = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const searching = query.trim().length > 1;
  const results = useMemo(
    () => (searching ? searchGraph(query) : []),
    [query, searching],
  );
  const matches = useMemo(
    () =>
      searching
        ? new Map(results.map(({ id, relevance }) => [id, relevance]))
        : null,
    [results, searching],
  );

  const selectedNode = selected ? nodesById.get(selected) : undefined;

  return (
    <div className="my-4 flex flex-col gap-4 text-white">
      <div className="relative w-full sm:w-96">
        <FaSearch
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400"
        />
        <input
          type="search"
          aria-label="Search the graph"
          placeholder="Search skills, jobs, projects..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) setSelected(results[0].id);
          }}
          className="h-9 w-full rounded-full border border-zinc-600 bg-transparent pl-10 pr-4 text-sm text-white scheme-dark transition-colors placeholder:text-zinc-400 hover:bg-zinc-800 focus-visible:border-palette-blue focus-visible:outline-hidden"
        />
      </div>
      <div className="relative">
        {/* Over the empty top of the graph, so nothing moves while typing */}
        <div
          aria-live="polite"
          className="absolute inset-x-0 top-0 z-10 flex flex-row items-center gap-2 overflow-x-auto text-sm text-zinc-300 [scrollbar-width:none]"
        >
          {searching && results.length === 0 && (
            <p>Nothing similar was found.</p>
          )}
          {results.map(({ id }) => (
            <NodePill
              key={id}
              id={id}
              onClick={() => setSelected(id === selected ? null : id)}
              className={cn(
                "shrink-0 whitespace-nowrap bg-background",
                id === selected && "border-highlight",
              )}
            />
          ))}
        </div>
        <div
          ref={containerRef}
          className="h-[26rem] overflow-hidden sm:h-[38rem]"
        >
          {width > 0 && (
            <GraphView
              width={width}
              height={width < 560 ? 416 : 608}
              matches={matches}
              selected={selected}
              onSelect={setSelected}
            />
          )}
        </div>
      </div>
      {selectedNode && (
        <NodeDetails node={selectedNode} onSelect={setSelected} />
      )}
    </div>
  );
};
