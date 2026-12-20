import { z } from "zod";

// "2026/4/2" would be read in the local time zone, so append one to make it UTC.
const dateSchema = z
  .string()
  .transform((date) => `${date} UTC`)
  .pipe(z.coerce.date());

const listElementSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  image: z.string(),
});

export const aboutSchema = z.object({
  logos: z.array(
    z.object({
      path: z.string(),
      href: z.string().nullable(),
      alt: z.string(),
    }),
  ),
  programmingLanguages: z.array(listElementSchema),
  technologies: z.array(listElementSchema),
  education: z
    .object({
      institution: z.string(),
      degree: z.string(),
      date: z.string(),
      details: z.array(z.string()),
    })
    .optional(),
  languages: z
    .array(z.object({ language: z.string(), level: z.string() }))
    .optional(),
});

export const experienceSchema = z.object({
  experience: z.array(
    z.object({
      title: z.string(),
      /** Used in the timeline when the title is too long. */
      shortTitle: z.string().optional(),
      date: z.string(),
      position: z.string(),
      images: z.array(
        z.object({
          path: z.string(),
          description: z.string(),
        }),
      ),
      links: z.array(z.object({ path: z.string(), description: z.string() })),
      description: z.array(z.string()),
    }),
  ),
});

const projectSchema = z.object({
  title: z.string(),
  github_repo: z.string().optional(),
  description: z.array(z.string()),
  dateStart: dateSchema,
  dateEnd: dateSchema,
  links: z.array(z.object({ path: z.string(), description: z.string() })),
  result: z.string().optional(),
  images: z.array(
    z.object({
      path: z.string(),
      description: z.string(),
      // Width / height, used to size the tile in the collage
      aspectRatio: z.number().positive().optional(),
      // Part of the photo to keep when its tile is narrower, as a CSS object-position
      position: z.string().optional(),
    }),
  ),
  technologies: z.array(z.string()),
});

export const projectsSchema = z.object({
  projects: z.array(projectSchema),
  technologiesOptions: z.array(z.string()),
});

export const competitionsSchema = z.object({
  projects: z.array(
    projectSchema.extend({
      category: z.enum([
        "Robotics",
        "Competitive Programming",
        "Hackathons",
        "Courses",
        "Awards",
      ]),
    }),
  ),
});

/** Names in `connects`, `links` and `experienceTechnologies` are the titles used in the other files. */
export const graphSchema = z.object({
  concepts: z.array(
    z.object({
      name: z.string(),
      type: z.string().default("Idea"),
      description: z.string(),
      keywords: z.array(z.string()),
      connects: z.array(z.string()),
    }),
  ),
  links: z.array(z.object({ from: z.string(), to: z.array(z.string()) })),
  experienceTechnologies: z.record(z.string(), z.array(z.string())),
  technologyNames: z.record(z.string(), z.string()),
  technologyKeywords: z.record(z.string(), z.array(z.string())),
});

export const generalSchema = z.object({
  contact: z.object({
    github: z.string(),
    linkedin: z.string(),
    email: z.string(),
  }),
  github_repo: z.string(),
  github_owner: z.string(),
  github_email: z.string(),
  github_noreply_email: z.string(),
});
