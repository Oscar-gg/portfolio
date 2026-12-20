import { useState } from "react";

import { competitions } from "~/data/typed/objects";

import { CollageTile } from "./card/collageTile";
import { FilterPill } from "./filter/filterPill";

const ALL = "All";

const sortedItems = [...competitions].sort(
  (a, b) => b.dateEnd.getTime() - a.dateEnd.getTime(),
);

const categories = [ALL, ...new Set(sortedItems.map((item) => item.category))];

export const AdditionalExperience = () => {
  const [category, setCategory] = useState<string>(ALL);

  const visibleItems = sortedItems.filter(
    (item) => category === ALL || item.category === category,
  );

  return (
    <div>
      <div
        className="my-4 flex flex-row flex-wrap gap-2"
        role="group"
        aria-label="Filter by category"
      >
        {categories.map((name) => (
          <FilterPill
            key={name}
            selected={name === category}
            onClick={() => setCategory(name)}
          >
            {name}
          </FilterPill>
        ))}
      </div>
      <ul className="flex flex-row flex-wrap gap-2">
        {visibleItems.map((item) => (
          <CollageTile key={item.title} item={item} />
        ))}
        {/* Takes the free space of the last row, so its tiles aren't stretched */}
        <li className="hidden h-0 grow-[10] sm:block" aria-hidden />
      </ul>
    </div>
  );
};
