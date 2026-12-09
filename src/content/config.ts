import { defineCollection, z } from 'astro:content';

const stories = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    cover: z.string().default('/images/uploads/default-cover.jpg'),
    pubDate: z.coerce.date().optional(),
  }),
});

export const collections = { stories };


