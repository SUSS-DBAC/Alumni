import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Loader-style Content Layer (Astro 7). `sample: true` marks placeholder
// content that must be replaced with real, confirmed content before launch.
const events = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    location: z.string().optional(),
    status: z.enum(['upcoming', 'past']).default('past'),
    excerpt: z.string().optional(),
    image: z.string().optional(),
    sample: z.boolean().optional(),
  }),
});

const alumni = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/alumni' }),
  schema: z.object({
    name: z.string(),
    cohort: z.string().optional(),
    role: z.string().optional(),
    thesis: z.string().optional(),
    excerpt: z.string().optional(),
    sample: z.boolean().optional(),
  }),
});

const knowledge = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/knowledge' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    year: z.number(),
    type: z.enum(['thesis', 'journal', 'book', 'report']),
    summary: z.string().optional(),
    sample: z.boolean().optional(),
  }),
});

export const collections = { events, alumni, knowledge };
