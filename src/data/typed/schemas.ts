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
