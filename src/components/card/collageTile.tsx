import { type CSSProperties } from "react";
import {
  FaAward,
  FaCode,
  FaExternalLinkAlt,
  FaGraduationCap,
  FaLaptopCode,
  FaRobot,
} from "react-icons/fa";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { type competitions } from "~/data/typed/objects";
import { formatMonthRange } from "~/utils/date";

import { ImageCarousel } from "../carousel/imageCarousel";
import { GithubStats } from "./githubStats";
import { type ProjectInfo } from "./projectCard";

type CollageItem = (typeof competitions)[number];

/** Shown on the tiles that don't have a photo. */
const categoryIcons = {
  Robotics: FaRobot,
  "Competitive Programming": FaCode,
  Hackathons: FaLaptopCode,
  Courses: FaGraduationCap,
  Awards: FaAward,
};

/** Tile width / height: follows the photo, without getting too narrow or too wide. */
const getTileRatio = (item: ProjectInfo) =>
  Math.min(Math.max(item.images[0]?.aspectRatio ?? 1.2, 0.8), 1.7);

export const CollageTile = ({ item }: { item: CollageItem }) => {
  const image = item.images[0];
  const Icon = categoryIcons[item.category];
  const date = formatMonthRange(item.dateStart, item.dateEnd);

  return (
    <li
      // Two columns on phones; on larger screens the width follows the photo
      className="h-48 max-w-full grow basis-[40%] sm:h-64 sm:grow-(--ratio) sm:basis-[calc(var(--ratio)*16rem)]"
      style={{ "--ratio": getTileRatio(item) } as CSSProperties}
    >
      <Dialog>
        <DialogTrigger className="group relative block h-full w-full overflow-hidden rounded-md bg-tertiary text-left text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-palette-blue">
          {image ? (
            <img
              src={image.path}
              alt=""
              loading="lazy"
              style={{ objectPosition: image.position }}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          ) : (
            <Icon
              aria-hidden
              className="absolute left-1/2 top-[38%] h-14 w-14 -translate-x-1/2 -translate-y-1/2 text-white/20 sm:h-20 sm:w-20"
            />
          )}
          <span className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-black via-black/80 to-transparent p-3 pt-12">
            <span className="text-sm font-semibold leading-tight sm:text-lg">
              {item.title}
            </span>
            {item.result && (
              <span className="text-xs text-highlight sm:text-sm">{item.result}</span>
            )}
            <span className="text-xs text-zinc-300 sm:text-sm">{date}</span>
          </span>
        </DialogTrigger>
        <DialogContent className="block h-fit max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogTitle className="pr-6 text-2xl">{item.title}</DialogTitle>
          <DialogDescription className="mt-1">{date}</DialogDescription>
          {item.result && <p className="mt-1 text-highlight">{item.result}</p>}
          {item.images.length > 1 ? (
            <div className="mb-10 mt-4 h-[45vh] px-10">
              <ImageCarousel images={item.images} />
            </div>
          ) : (
            image && (
              <img
                src={image.path}
                alt={image.description}
                className="mx-auto mt-4 max-h-[45vh] rounded-md"
              />
            )
          )}
          <div className="mt-4 flex flex-col gap-3">
            {item.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {item.technologies.length > 0 && (
            <ul className="mt-4 flex flex-row flex-wrap gap-2">
              {item.technologies.map((technology) => (
                <li
                  key={technology}
                  className="rounded bg-white/10 px-2 py-0.5 text-sm"
                >
                  {technology}
                </li>
              ))}
            </ul>
          )}
          {item.links.length > 0 && (
            <div className="mt-4 flex flex-row flex-wrap gap-x-6 gap-y-2">
              {item.links.map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  target="_blank"
                  className="flex flex-row items-center gap-x-2 hover:underline"
                >
                  <FaExternalLinkAlt aria-hidden className="shrink-0" />
                  {link.description}
                </a>
              ))}
            </div>
          )}
          {item.github_repo && <GithubStats repoUrl={item.github_repo} />}
        </DialogContent>
      </Dialog>
    </li>
  );
};
