import { useState } from "react";

import { projects, technologiesOptions } from "~/data/typed/objects";

import {
  ProjectFilter,
  emptyFilters,
  filterProjects,
  isFiltering,
} from "./filter/projectFilter";
import { ProjectList } from "./List/projectList";

const countProjects = (technology: string) =>
  projects.filter((project) => project.technologies.includes(technology))
    .length;

const technologiesByUse = [...technologiesOptions].sort(
  (a, b) => countProjects(b) - countProjects(a),
);

export const Projects = () => {
  const [filters, setFilters] = useState(emptyFilters);

  return (
    <>
      <ProjectFilter
        technologies={technologiesByUse}
        filters={filters}
        setFilters={setFilters}
      />
      <ProjectList
        projects={filterProjects(projects, filters)}
        hasFilters={isFiltering(filters)}
      />
    </>
  );
};
