import { graph } from "~/data/typed/graph";

const MAX_RESULTS = 8;
const MIN_SCORE = 0.3;
/** Results that are much worse than the best one are left out. */
const MIN_SCORE_FROM_BEST = 0.5;

/** "Robótica" -> "robotica" */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

/** Keeps the symbols of names like C++ and Node.js. */
const toWords = (text: string) =>
  normalize(text)
    .split(/[^\p{L}\p{N}+#.]+/u)
    .map((word) => word.replace(/\.+$/, ""))
    .filter(Boolean);

/**
 * Number of typos (missing, extra, wrong, or swapped letters) between the query and the word.
 * With `asPrefix`, the query can also be the start of the word.
 */
const countTypos = (query: string, word: string, asPrefix: boolean) => {
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: word.length + 1 }, (_, j) => j);
  for (let i = 1; i <= query.length; i++) {
    const current = [i];
    for (let j = 1; j <= word.length; j++) {
      const same = query[i - 1] === word[j - 1];
      let typos = Math.min(
        (previous[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + (same ? 0 : 1),
      );
      if (
        i > 1 &&
        j > 1 &&
        query[i - 1] === word[j - 2] &&
        query[i - 2] === word[j - 1]
      ) {
        typos = Math.min(typos, (beforePrevious[j - 2] ?? 0) + 1);
      }
      current.push(typos);
    }
    beforePrevious = previous;
    previous = current;
  }
  return asPrefix ? Math.min(...previous) : (previous[word.length] ?? 0);
};

/** From 0 (different) to 1 (equal). */
const compareWords = (query: string, word: string) => {
  if (query === word) return 1;
  if (word.startsWith(query)) return 0.8 + 0.15 * (query.length / word.length);
  if (query.length < 3) return 0;
  if (word.includes(query)) return 0.6;

  const allowedTypos = query.length < 4 ? 0 : query.length < 7 ? 1 : 2;
  const typos = countTypos(query, word, false);
  if (typos <= allowedTypos) return 0.9 - 0.12 * typos;
  // The word may still be incomplete, e.g. "robto" for "robotics"
  const prefixTypos = countTypos(query, word, true);
  if (prefixTypos <= allowedTypos && word.startsWith(query.charAt(0))) {
    return 0.7 - 0.12 * prefixTypos;
  }
  return 0;
};

const index = graph.nodes.map((node) => ({
  id: node.id,
  fields: [
    { words: toWords(node.id), weight: 1 },
    { words: node.keywords.flatMap(toWords), weight: 0.8 },
    { words: toWords(node.type), weight: 0.7 },
    { words: toWords(node.description ?? ""), weight: 0.55 },
  ],
}));

export interface SearchResult {
  id: string;
  /** From 0 to 1, where 1 is the best match of the search */
  relevance: number;
}

/** Finds the nodes that are most similar to the query, best first. Accepts typos. */
export const searchGraph = (query: string): SearchResult[] => {
  const queryWords = toWords(query);
  if (queryWords.length === 0) return [];

  const results = index
    .map(({ id, fields }) => {
      const total = queryWords.reduce((sum, queryWord) => {
        const scores = fields.flatMap(({ words, weight }) =>
          words.map((word) => compareWords(queryWord, word) * weight),
        );
        return sum + Math.max(0, ...scores);
      }, 0);
      // Among equal matches, prefer the shortest name: "Python" over "Automate with Python"
      const nameLength = fields[0]?.words.length ?? 1;
      return { id, score: total / queryWords.length - 0.01 * nameLength };
    })
    .filter(({ score }) => score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score);

  const best = results[0]?.score ?? 1;
  return results
    .filter(({ score }) => score >= best * MIN_SCORE_FROM_BEST)
    .slice(0, MAX_RESULTS)
    .map(({ id, score }) => ({ id, relevance: score / best }));
};
