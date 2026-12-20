import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Card, CardContent } from "~/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "~/components/ui/carousel";
import { experience } from "~/data/typed/objects";
import { cn } from "~/utils/utils";
import { ExperienceCard } from "./card/experienceCard";
import { ExperienceTimeline } from "./ExperienceTimeline";

export const Experience = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const previousHeight = useRef<number | null>(null);

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      previousHeight.current = carouselRef.current?.offsetHeight ?? null;
      setSelected(api.selectedScrollSnap());
    };
    api.on("select", handleSelect);
    return () => {
      api.off("select", handleSelect);
    };
  }, [api]);

  // Each job has its own height, so move smoothly from one to the next
  useLayoutEffect(() => {
    const carousel = carouselRef.current;
    const from = previousHeight.current;
    if (!carousel || from === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = carousel.animate(
      [{ height: `${from}px` }, { height: `${carousel.offsetHeight}px` }],
      { duration: 300, easing: "ease-out" },
    );
    return () => animation.cancel();
  }, [selected]);

  return (
    <div>
      <ExperienceTimeline
        items={experience}
        selected={selected}
        onSelect={(index) => api?.scrollTo(index)}
      />
      <Carousel ref={carouselRef} setApi={setApi} className="w-full">
        <CarouselContent className="items-start">
          {experience.map((element, index) => (
            // Only the selected job takes up space, or the longest one would set the height
            <CarouselItem
              key={element.title}
              className={cn(index !== selected && "h-0")}
            >
              <Card className="bg-black">
                <CardContent>
                  <ExperienceCard {...element} />
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};
