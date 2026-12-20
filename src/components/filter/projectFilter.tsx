import { useState, type Dispatch, type SetStateAction } from "react";
import { FaSearch } from "react-icons/fa";

import { type ProjectInfo } from "../card/projectCard";
import { FilterPill } from "./filterPill";

/** Technologies shown before "Show more". */
const COLLAPSED_TECHNOLOGIES = 9;

export interface ProjectFilters {
  technologies: string[];
  search: string;
  /** yyyy-mm-dd, or empty when there is no limit */
  after: string;
  before: string;
}

export const emptyFilters: ProjectFilters = {
  technologies: [],
  search: "",
  after: "",
  before: "",
};

export const isFiltering = (filters: ProjectFilters) =>
  filters.technologies.length > 0 ||
  filters.search !== "" ||
  filters.after !== "" ||
  filters.before !== "";

export const filterProjects = (
  projects: ProjectInfo[],
  { technologies, search, after, before }: ProjectFilters,
) => {
  const text = search.trim().toLowerCase();

  return projects.filter(
    (project) =>
      technologies.every((name) => project.technologies.includes(name)) &&
      [project.title, ...project.description]
        .join(" ")
        .toLowerCase()
        .includes(text) &&
      (after === "" || project.dateEnd >= new Date(after)) &&
      (before === "" || project.dateStart <= new Date(before)),
  );
};

const fieldStyle =
  "h-9 rounded-full border border-zinc-600 bg-transparent px-4 text-sm text-white scheme-dark transition-colors placeholder:text-zinc-400 hover:bg-zinc-800 focus-visible:border-palette-blue focus-visible:outline-hidden";

export const ProjectFilter = ({
  technologies,
  filters,
  setFilters,
}: {
  /** The first ones are always visible, so put the most relevant first */
  technologies: string[];
  filters: ProjectFilters;
  setFilters: Dispatch<SetStateAction<ProjectFilters>>;
}) => {
  const [showAll, setShowAll] = useState(false);

  const visibleTechnologies = technologies.filter(
    (name, index) =>
      showAll ||
      index < COLLAPSED_TECHNOLOGIES ||
      filters.technologies.includes(name),
  );

  const toggleTechnology = (name: string) =>
    setFilters({
      ...filters,
      technologies: filters.technologies.includes(name)
        ? filters.technologies.filter((other) => other !== name)
        : [...filters.technologies, name],
    });

  return (
    <div className="my-4 flex flex-col gap-3 text-white">
      <div
        className="flex flex-row flex-wrap gap-2"
        role="group"
        aria-label="Filter by technology"
      >
        <FilterPill
          selected={filters.technologies.length === 0}
          onClick={() => setFilters({ ...filters, technologies: [] })}
        >
          All
        </FilterPill>
        {visibleTechnologies.map((name) => (
          <FilterPill
            key={name}
            selected={filters.technologies.includes(name)}
            onClick={() => toggleTechnology(name)}
          >
            {name}
          </FilterPill>
        ))}
        {technologies.length > COLLAPSED_TECHNOLOGIES && (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll(!showAll)}
            className="px-2 py-1.5 text-sm text-palette-blue hover:underline"
          >
            {showAll
              ? "Show less"
              : `Show more (${technologies.length - visibleTechnologies.length})`}
          </button>
        )}
      </div>
      <div className="flex flex-row flex-wrap items-center gap-x-4 gap-y-2">
        <div className="relative w-full sm:w-64">
          <FaSearch
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400"
          />
          <input
            type="text"
            aria-label="Search projects"
            placeholder="Search projects"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className={`${fieldStyle} w-full pl-10`}
          />
        </div>
        <label className="flex flex-row items-center gap-x-2 text-sm text-zinc-300">
          <span className="w-10 sm:w-auto">From</span>
          <input
            type="date"
            value={filters.after}
            onChange={(e) => setFilters({ ...filters, after: e.target.value })}
            className={fieldStyle}
          />
        </label>
        <label className="flex flex-row items-center gap-x-2 text-sm text-zinc-300">
          <span className="w-10 sm:w-auto">To</span>
          <input
            type="date"
            value={filters.before}
            onChange={(e) => setFilters({ ...filters, before: e.target.value })}
            className={fieldStyle}
          />
        </label>
        {isFiltering(filters) && (
          <button
            type="button"
            onClick={() => setFilters(emptyFilters)}
            className="text-sm text-palette-blue hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
};
