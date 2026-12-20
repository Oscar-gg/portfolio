import { cn } from "~/utils/utils";

interface IconListElement {
  image: string;
  title: string;
  description?: string;
}

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";

const IconItem = ({
  element,
  size,
}: {
  element: IconListElement;
  size: string;
}) => (
  <div
    className="flex flex-row items-center gap-x-2 rounded-md bg-black p-2"
    key={element.title}
  >
    <img
      className={cn(
        "h-10 w-auto",
        size === "medium" && "sm:h-16",
        size === "large" && "sm:h-20",
      )}
      src={element.image}
      alt={element.title}
    />
    <div className="flex w-full min-w-0 px-1 sm:px-3 flex-col items-center justify-between align-middle text-white">
      <h3 className="sm:text-xl">{element.title}</h3>
      {element.description && <p className="text-sm">{element.description}</p>}
    </div>
  </div>
);

export const IconList = ({
  list,
  className,
  size = "medium",
  maxItems = 4,
  accordionMessage = "Details",
}: {
  list: IconListElement[];
  className?: string;
  size?: "small" | "medium" | "large";
  maxItems?: number;
  accordionMessage?: string;
}) => {
  const displayItems = list.slice(0, maxItems);
  const detailItems = list.slice(maxItems);

  return (
    <div className="">
      <div
        className={cn(
          "grid grid-cols-2 flex-row flex-wrap gap-3 rounded-md lg:grid-cols-3",
          size === "small" && "md:flex",
          className,
        )}
      >
        {displayItems.map((element) => (
          <IconItem key={element.title} element={element} size={size} />
        ))}
      </div>
      {detailItems.length > 0 && (
        <Accordion type="single" collapsible className="mt-4 w-full">
          <AccordionItem className="border-b-0 text-white" value="list-details">
            <AccordionTrigger>
              {accordionMessage} ({detailItems.length})
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-row flex-wrap gap-3">
                {detailItems.map((element) => (
                  <IconItem key={element.title} element={element} size={size} />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
};
