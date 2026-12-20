import { type NodeKind } from "~/data/typed/graph";

/**
 * Ideas are outlined and technologies are gray, so only three hues have to be told apart.
 * The hues were checked for color blindness on the site's background.
 */
export const nodeStyles: Record<
  NodeKind,
  { fill: string; stroke: string }
> = {
  concept: { fill: "#0f0f0f", stroke: "#ffffff" },
  experience: { fill: "#338ced", stroke: "#338ced" },
  project: { fill: "#e76624", stroke: "#e76624" },
  activity: { fill: "#00a888", stroke: "#00a888" },
  technology: { fill: "#71717a", stroke: "#71717a" },
};

const gray = { fill: "#a1a1aa", stroke: "#a1a1aa" };

/** For the graph behind the name: a single color, but ideas are still outlined. */
export const decorativeStyles: typeof nodeStyles = {
  concept: { ...gray, fill: nodeStyles.concept.fill },
  experience: gray,
  project: gray,
  activity: gray,
  technology: gray,
};
