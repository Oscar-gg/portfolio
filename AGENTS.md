# Working in this repository

Oscar Arreola's portfolio and blog, live at https://oaa.dev. Every merge to `main` is deployed by Vercel.

Next.js (pages router, no `app/` directory), React 19, TypeScript, Tailwind CSS 4, tRPC, Prisma 7 on Supabase Postgres, and NextAuth 4. Check `package.json` for exact versions.

## Commands

| Command | What it does |
| --- | --- |
| `npm ci` | Install dependencies (also generates the Prisma client) |
| `npm run dev` | Development server on port 3000 |
| `npm run lint` | ESLint. Existing warnings are fine; errors are not |
| `npm run typecheck` | TypeScript |
| `npm run build` | Production build. Needs the variables in `.env` |

There are no automated tests. Before finishing, run lint, typecheck and build, and look at visual changes in a browser at desktop and phone widths.

## Where things are

- `src/data/json/`: the content of the home page. Most content changes only need an edit here.
- `src/data/typed/`: zod schemas for those files (`schemas.ts`) and the parsed values that components import (`objects.ts`).
- `src/components/`: one component per home page section. `ui/` has the shadcn components.
- `src/pages/blog/`: the blog. Posts are in the database, not in the repository.
- `src/server/api/routers/`: tRPC procedures.
- `src/env.js`: validation of environment variables.
- `public/`: images, referenced from the JSON files by absolute path (`/Competitions/Icpc.jpeg`).

`rag/` has old notebooks that aren't part of the site. `writing/` is private and ignored by git; never commit it.

## Editing content

- `Experience.json` is shown in file order: keep it sorted by end date, newest first. Its dates are free text. Add a `shortTitle` if the title is too long for the timeline.
- `Projects.json` and `Competitions.json` (the "Additional Experience" collage) are sorted by `dateEnd` in code. Write dates as `2026/5/1`.
- In `Competitions.json`:
  - `category` must be one of the values in `schemas.ts`. A new category also needs an icon in `collageTile.tsx`.
  - The collage only shows months. When just the year is known, use January 1 to December 31 and it shows "2026".
  - Set `aspectRatio` (width / height) on the first image of each item, so the tile fits the photo.
  - If a narrow tile crops out the important part of a photo, set `position` on that image (`"90% 50%"` keeps the right side).
- `Graph.json` has what the graph below the "Additional Experience" collage can't get from the other files: ideas, links between items, and the technologies of each job. The other nodes come from `Experience.json`, `Projects.json` and `Competitions.json`.
  - Items are referenced by their exact title. If you rename or remove one, update `Graph.json` too, or the build fails.
  - New projects and activities show up by themselves, connected to their technologies. Add them to the `connects` list of the ideas they relate to.
- Don't edit `technologiesOptions` in `Projects.json` by hand: a pre-commit hook generates it. The hook also formats the JSON files (2 spaces, final newline).
- Resize large photos before adding them (about 1920px on the longest side, under 900 KB).
- The content is about a real person. Don't invent dates, results or descriptions; ask when something is missing.

## Code conventions

- Import with the `~/` alias, which points to `src/`.
- Format dates with `src/utils/date.ts`. It uses a fixed language and time zone; `toLocaleDateString()` makes the server and browser render different text and causes hydration errors.
- Style with Tailwind classes. The theme is in `src/styles/globals.css`; there is no `tailwind.config`.
- Reuse `FilterPill` for filters, so they look the same across the site.
- New environment variables go in `src/env.js` (schema and `runtimeEnv`) and `.env.example`. Never commit `.env`.

## Server and database

- Choose the procedure by who may call it: `publicProcedure`, `protectedProcedure` (signed in) or `adminProcedure` (`ADMIN_EMAIL` only).
- Keep admin checks as `!session || session.user.email !== env.ADMIN_EMAIL`. Don't shorten them to `session?.user.email`: it would let anyone in if both sides were undefined.
- `src/server/supabase.ts` uses the service role key, which skips all access rules. Only import it from server code.
- Assume `.env` points to the live database. Don't run `npm run db:push` or write test data without asking. Opening a blog post also adds a view.
- The `Post` model is unused but kept on purpose: removing it and pushing the schema would delete its table.

## Pull requests

- Work on a branch and open a pull request to `main`. These checks are required: `lint-and-typecheck`, `pre-commit`, and Vercel.
- Run `pre-commit run --files <changed files>` before committing.
- Don't put links to AI sessions in commits or pull requests.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
