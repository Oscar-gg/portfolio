import { useEffect, useRef } from "react";

import { type experience } from "~/data/typed/objects";
import { cn } from "~/utils/utils";

export const ExperienceTimeline = ({
  items,
  selected,
  onSelect,
}: {
  items: typeof experience;
  selected: number;
  onSelect: (index: number) => void;
}) => {
  const listRef = useRef<HTMLOListElement>(null);

  // Keep the selected job visible when the row is wider than the screen.
  // scrollIntoView would also move the page vertically.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[selected];
    if (!list || !(item instanceof HTMLElement)) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [selected]);

  return (
    <ol
      ref={listRef}
      className="relative my-4 flex overflow-x-auto p-1 [scrollbar-width:none] max-xl:mask-r-from-85% max-xl:pr-14"
    >
      {items.map(({ title, shortTitle }, index) => {
        const isSelected = index === selected;
        return (
          <li key={title} className="relative min-w-28 flex-1">
            {index < items.length - 1 && (
              <span className="absolute left-0 top-1.5 h-0.5 w-full bg-zinc-700" />
            )}
            <button
              type="button"
              aria-current={isSelected}
              onClick={() => onSelect(index)}
              className="group relative flex h-full w-full cursor-pointer flex-col items-start pr-3 text-left"
            >
              <span
                className={cn(
                  "h-3.5 w-3.5 shrink-0 rounded-full border-2 border-zinc-500 bg-background transition-all group-hover:border-white",
                  isSelected &&
                    "border-palette-blue bg-palette-blue ring-4 ring-palette-blue/35 group-hover:border-palette-blue",
                )}
              />
              <span
                className={cn(
                  "mt-3 text-sm leading-tight text-zinc-400 transition-colors group-hover:text-white",
                  isSelected && "font-semibold text-white",
                )}
              >
                {shortTitle ?? title}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
};
