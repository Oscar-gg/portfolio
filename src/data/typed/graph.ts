import Graph from "~/data/json/Graph.json";
import { formatMonthRange } from "~/utils/date";

import { competitions, experience, projects } from "./objects";
import { graphSchema } from "./schemas";

export type NodeKind =
  | "experience"
  | "project"
  | "activity"
  | "concept"
  | "technology";

export interface GraphNode {
  /** Title of the item, unique in the graph */
  id: string;
  kind: NodeKind;
  /** Shown in the details, e.g. "Robotics" or "Company" */
  type: string;
  date?: string;
  description?: string;
  keywords: string[];
}

export interface GraphLink {
  source: string;
  target: string;
}

const {
  concepts,
  links,
  experienceTechnologies,
  technologyNames,
  technologyKeywords,
} = graphSchema.parse(Graph);

const buildGraph = () => {
  const nodes = new Map<string, GraphNode>();
  const linksByKey = new Map<string, GraphLink>();

  const addNode = (node: GraphNode) => {
    if (nodes.has(node.id)) {
      throw new Error(`Graph: "${node.id}" is used by more than one item`);
    }
    nodes.set(node.id, node);
  };

  const addLink = (source: string, target: string) => {
    for (const id of [source, target]) {
      // Fails the build when an item is renamed in one file but not in Graph.json
      if (!nodes.has(id)) {
        throw new Error(`Graph: "${id}" doesn't match the title of any item`);
      }
    }
    linksByKey.set([source, target].sort().join("|"), { source, target });
  };

  const addTechnologies = (id: string, technologies: string[]) => {
    for (const technology of technologies) {
      const name = technologyNames[technology] ?? technology;
      if (!nodes.has(name)) {
        addNode({
          id: name,
          kind: "technology",
          type: "Technology",
          keywords: technologyKeywords[name] ?? [],
        });
      }
      addLink(id, name);
    }
  };

  for (const item of experience) {
    addNode({
      id: item.title,
      kind: "experience",
      type: item.position,
      date: item.date,
      description: item.description.join(" "),
      keywords: ["job", "experience"],
    });
  }

  for (const item of projects) {
    addNode({
      id: item.title,
      kind: "project",
      type: "Project",
      date: formatMonthRange(item.dateStart, item.dateEnd),
      description: item.description.join(" "),
      keywords: ["project"],
    });
    addTechnologies(item.title, item.technologies);
  }

  for (const item of competitions) {
    addNode({
      id: item.title,
      kind: "activity",
      type: item.result ? `${item.category} · ${item.result}` : item.category,
      date: formatMonthRange(item.dateStart, item.dateEnd),
      description: item.description.join(" "),
      keywords: [item.category],
    });
    addTechnologies(item.title, item.technologies);
  }

  for (const [title, technologies] of Object.entries(experienceTechnologies)) {
    addTechnologies(title, technologies);
  }

  for (const concept of concepts) {
    addNode({
      id: concept.name,
      kind: "concept",
      type: concept.type,
      description: concept.description,
      keywords: concept.keywords,
    });
  }
  for (const concept of concepts) {
    concept.connects.forEach((title) => addLink(concept.name, title));
  }

  for (const { from, to } of links) {
    to.forEach((title) => addLink(from, title));
  }

  return { nodes: [...nodes.values()], links: [...linksByKey.values()] };
};

export const graph = buildGraph();

/** Ids of the nodes that are connected to each node. */
export const neighbors = new Map<string, Set<string>>(
  graph.nodes.map((node) => [node.id, new Set<string>()]),
);
for (const { source, target } of graph.links) {
  neighbors.get(source)?.add(target);
  neighbors.get(target)?.add(source);
}
