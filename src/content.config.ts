import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Loader-style Content Layer (Astro 7). `sample: true` marks placeholder
// content that must be replaced with real, confirmed content before launch.
//
// Publication state (v1.3.1): `publishStatus` is the single gate for what
// may appear on any deployed site (preview or production). Local dev shows
// everything, labelled; every build shows `published` only. See
// src/lib/content.ts. Never use import.meta.env.PROD to decide visibility.
//
// NOTE (audit D1): the field is named `publishStatus`, not `status`,
// because the events collection already uses `status` for the event timing
// ('upcoming' | 'past'). Renaming that field would touch every events page.
const publishStatusField = z.enum(['draft', 'review', 'published']).default('draft');
const bodyLangField = z.enum(['en', 'zh', 'both']).default('en');

const events = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    title_zh: z.string().optional(),
    date: z.coerce.date(),
    location: z.string().optional(),
    status: z.enum(['upcoming', 'past']).default('past'),
    excerpt: z.string().optional(),
    excerpt_zh: z.string().optional(),
    image: z.string().optional(),
    sample: z.boolean().optional(),
    publishStatus: publishStatusField,
    body_lang: bodyLangField,
  }),
});

const alumni = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/alumni' }),
  schema: z.object({
    name: z.string(),
    name_zh: z.string().optional(),
    cohort: z.string().optional(),
    role: z.string().optional(),
    role_zh: z.string().optional(),
    thesis: z.string().optional(),
    thesis_zh: z.string().optional(),
    image: z.string().optional(),
    excerpt: z.string().optional(),
    excerpt_zh: z.string().optional(),
    sample: z.boolean().optional(),
    publishStatus: publishStatusField,
    body_lang: bodyLangField,
  }),
});

const knowledge = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/knowledge' }),
  schema: z.object({
    title: z.string(),
    title_zh: z.string().optional(),
    author: z.string(),
    year: z.number(),
    type: z.enum(['thesis', 'journal', 'book', 'report']),
    summary: z.string().optional(),
    summary_zh: z.string().optional(),
    sample: z.boolean().optional(),
    publishStatus: publishStatusField,
    body_lang: bodyLangField,
  }),
});

export const collections = { events, alumni, knowledge };
