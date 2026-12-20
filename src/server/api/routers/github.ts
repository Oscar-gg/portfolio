import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

import { env } from "~/env";

import { Octokit } from "octokit";
import { graphql } from "@octokit/graphql";

const graphqlWithAuth = graphql.defaults({
  headers: {
    authorization: "Bearer " + env.GITHUB_TOKEN,
  },
});

import {
  githubRepo,
  githubOwner,
  githubEmail,
  githubNoReplyEmail,
} from "~/data/typed/objects";

interface QuerySchema {
  repository: {
    defaultBranchRef: {
      target: {
        history: {
          nodes: {
            additions: number;
            deletions: number;
          }[];
          pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
          };
        };
      };
    };
  };
}

const octokit = new Octokit({
  auth: env.GITHUB_TOKEN,
});

export const githubRouter = createTRPCRouter({
  fetchRepoDate: publicProcedure.query(async () => {
    return await getLastCommitDate({ githubOwner, githubRepo });
  }),

  fetchCommitContributions: publicProcedure
    .input(z.object({ repo_url: z.string() }))
    .query(async ({ input }) => {
      const matchRepoData = /https:\/\/github\.com\/([^\/]+)\/([^\/]+)/.exec(input.repo_url);

      if (!matchRepoData) {
        throw new Error("Invalid repo url");
      }

      const owner = matchRepoData[1];
      const repo = matchRepoData[2];

      if (!owner || !repo) {
        throw new Error("Owner or repo not found");
      }

      const commitData = await octokit.rest.repos.listCommits({
        owner: owner,
        repo: repo,
        per_page: 1,
      });

      const linkHeader = commitData.headers.link;
      const match = linkHeader?.match(/<[^>]+>; rel="last"/);

      let commitCount = -1;
      try {
        if (match) {
          // Extract the total number of pages from the Link header
          const lastPageUrl = match[0].substring(1, match[0].indexOf(">"));
          const matchResult = /[?&]+page=(\d+)/.exec(lastPageUrl);
          commitCount = parseInt(matchResult?.[1] ?? "-1", 10);
        } else {
          commitCount = commitData.data.length;
        }
      } catch (error: any) {
        console.error("Error fetching commit count:", error.message);
      }

      const lastCommitDate = await getLastCommitDate({
        githubOwner: owner,
        githubRepo: repo,
      });

      const userHistory = await getUserCommits({ owner, repo });

      const userCommits = userHistory.length;
      const additions = userHistory.reduce((sum, c) => sum + c.additions, 0);
      const deletions = userHistory.reduce((sum, c) => sum + c.deletions, 0);

      return {
        userCommits,
        commitCount,
        additions,
        deletions,
        lastCommitDate,
      };
    }),
});

/** GitHub returns at most 100 commits per request, so this reads every page. */
const getUserCommits = async ({
  owner,
  repo,
}: {
  owner: string;
  repo: string;
}) => {
  const commits: { additions: number; deletions: number }[] = [];
  let cursor: string | null = null;

  do {
    const response: QuerySchema = await graphqlWithAuth<QuerySchema>(
      `
        query GetUserCommitHistory($owner: String!, $repo: String!, $email: [String!], $cursor: String) {
          repository(owner: $owner, name: $repo) {
            defaultBranchRef {
              target {
                ... on Commit {
                  history(first: 100, after: $cursor, author: {emails: $email}) {
                    nodes {
                      additions
                      deletions
                    }
                    pageInfo {
                      hasNextPage
                      endCursor
                    }
                  }
                }
              }
            }
          }
        }
      `,
      {
        owner,
        repo,
        email: [githubEmail, githubNoReplyEmail],
        cursor,
      },
    );

    const { nodes, pageInfo } =
      response.repository.defaultBranchRef.target.history;
    commits.push(...nodes);
    cursor = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (cursor);

  return commits;
};

const getLastCommitDate = async ({
  githubOwner,
  githubRepo,
}: {
  githubOwner: string;
  githubRepo: string;
}) => {
  const lastCommit = await octokit.rest.repos.listCommits({
    per_page: 1,
    owner: githubOwner,
    repo: githubRepo,
  });

  const lastCommitDate = lastCommit?.data[0]?.commit?.author?.date
    ? new Date(lastCommit?.data[0]?.commit?.author?.date)
    : undefined;

  return lastCommitDate;
};
