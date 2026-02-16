import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Articles collection for blog posts
const articles = defineCollection({
  loader: glob({ pattern: "**/*.mdoc", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default("Dr. Ahmed Mostafa"),
    tags: z.array(z.string()).optional(),
    image: z.string().optional(),
  }),
});

export const collections = { articles };
