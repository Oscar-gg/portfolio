import { type RefObject, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { FileText, Pencil } from "lucide-react";

import { pillLinkStyle } from "./pillLink";

const GraphBackground = dynamic(
  () =>
    import("./Graph/GraphBackground").then((module) => module.GraphBackground),
  { ssr: false },
);

const handleMouseEnter = (
  key: string,
  refs: RefObject<Record<string, RefObject<HTMLSpanElement | null>>>,
  prev: RefObject<string>,
) => {
  if (key !== prev.current) {
    prev.current = key;

    for (const item in refs.current) {
      if (item !== key) {
        refs?.current?.[item]?.current?.classList.add("text-white");
        refs?.current?.[item]?.current?.classList.remove("text-palette-blue");
      } else {
        refs?.current?.[item]?.current?.classList.remove("text-white");
        refs?.current?.[item]?.current?.classList.add("text-palette-blue");
      }
    }
  }
};

export const Home = () => {
  const letterRefs = useRef<Record<string, RefObject<HTMLSpanElement | null>>>({});
  const pastLetter = useRef<string>("");

  return (
    <div>
      {/* The padding is the height of the navbar */}
      <div className="relative flex h-screen flex-col items-center justify-center overflow-clip pt-18">
        <div className="absolute inset-x-0 bottom-0 top-18 opacity-35">
          <GraphBackground />
          {/* Darkens the graph behind the name */}
          <div className="pointer-events-none absolute inset-0 bg-radial-[closest-side] from-background/85 via-background/60 to-transparent" />
        </div>
        <h2 className="pointer-events-none relative mb-10 text-center text-5xl text-secondary *:pointer-events-auto">
          <div
            className="group inline"
            onMouseEnter={() => handleMouseEnter("O", letterRefs, pastLetter)}
          >
            <span
              ref={(ref) => {
                letterRefs.current.O = { current: ref };
              }}
              className="text-7xl text-palette-blue duration-500"
            >
              O
            </span>
            scar{" "}
          </div>
          <div
            className="group inline "
            onMouseEnter={() => handleMouseEnter("A", letterRefs, pastLetter)}
          >
            <span
              className="text-7xl duration-500 "
              ref={(ref) => {
                letterRefs.current.A = { current: ref };
              }}
            >
              A
            </span>
            rreola{" "}
          </div>
          <div
            className="group inline"
            onMouseEnter={() => handleMouseEnter("A2", letterRefs, pastLetter)}
          >
            <span
              className="text-7xl duration-500 "
              ref={(ref) => {
                letterRefs.current.A2 = { current: ref };
              }}
            >
              A
            </span>
            lvarado
          </div>
        </h2>

        <div className="relative flex flex-row gap-x-3.5">
          <a
            href="/pdfs/Oscar_Arreola_Resume.pdf"
            target="_blank"
            className={pillLinkStyle}
          >
            <FileText aria-hidden className="h-4 w-4" />
            Resume
          </a>
          <Link href="/blog" className={pillLinkStyle}>
            <Pencil aria-hidden className="h-4 w-4" />
            Blog
          </Link>
        </div>
      </div>
    </div>
  );
};
