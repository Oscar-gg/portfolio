import { type ReactNode } from "react";

import { cn } from "~/utils/utils";

export const FilterPill = ({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={cn(
      "rounded-full border border-zinc-600 px-4 py-1.5 text-sm text-white transition-colors hover:bg-zinc-800",
      selected && "border-palette-blue bg-palette-blue hover:bg-palette-blue",
    )}
  >
    {children}
  </button>
);
