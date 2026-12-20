import dynamic from "next/dynamic";

// The layout is computed in the browser, and this keeps its libraries out of the main bundle
const GraphExplorer = dynamic(
  () => import("./Graph/GraphExplorer").then((module) => module.GraphExplorer),
  {
    ssr: false,
    loading: () => <div className="my-4 h-[29.25rem] sm:h-[41.25rem]" />,
  },
);

/** Closes the Additional Experience section: everything on the page, and how it relates */
export const ExperienceGraph = () => (
  <div id="graph" className="mt-16">
    <h3 className="mb-3 text-2xl text-white">How it all connects</h3>
    <p className="text-white">
      My jobs, projects, and interests in one graph. Search for anything, or
      select a point to explore.
    </p>
    <GraphExplorer />
  </div>
);
