import { useState } from "react";
import { FaExternalLinkAlt } from "react-icons/fa";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { api } from "~/utils/api";

/** The stats are only requested once the accordion is opened. */
export const GithubStats = ({ repoUrl }: { repoUrl: string }) => {
  const [opened, setOpened] = useState(false);

  const {
    data: commitContributions,
    isLoading,
    isError,
  } = api.github.fetchCommitContributions.useQuery(
    { repo_url: repoUrl },
    { enabled: opened },
  );

  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="github-stats" onClick={() => setOpened(true)}>
        <AccordionTrigger>My contributions (github stats)</AccordionTrigger>
        <AccordionContent>
          {isLoading && <p>Loading...</p>}
          {isError && <p>Error while fetching</p>}
          {commitContributions && (
            <div className="flex flex-col flex-wrap gap-3">
              <p>
                Commits: {commitContributions.userCommits} out of{" "}
                {commitContributions.commitCount}
              </p>
              <p>Additions: {commitContributions.additions}</p>
              <p>Deletions: {commitContributions.deletions}</p>
              <p>
                Last commit date:{" "}
                {commitContributions.lastCommitDate?.toDateString() ??
                  "Error while fetching"}
              </p>
              <a href={repoUrl} target="_blank">
                <div className="flex flex-row items-center justify-start gap-x-2">
                  <FaExternalLinkAlt className="shrink-0" size={16} />{" "}
                  <p className="items-center text-base">Link</p>
                </div>
              </a>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
