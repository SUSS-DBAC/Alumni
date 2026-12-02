import { getCollection, type CollectionEntry } from 'astro:content';

export type CollectionName = 'events' | 'alumni' | 'knowledge';

/**
 * Publication gate (v1.3.1 §9.1–9.2). A content entry is public only when
 * its `publishStatus` is 'published'.
 *
 * - Local dev (`astro dev`, import.meta.env.DEV): everything is visible,
 *   clearly labelled as sample/draft where applicable.
 * - Every build (`astro build`, incl. Cloudflare Pages preview deployments):
 *   only `published` entries are generated. Preview and production show the
 *   same public content.
 *
 * Never use `import.meta.env.PROD` to decide whether content is public:
 * preview deployments are also built in production mode.
 */
export function isPublic(entry: CollectionEntry<CollectionName>): boolean {
  if (import.meta.env.DEV) return true;
  return entry.data.publishStatus === 'published';
}

/** Get all public entries of a collection, using the single shared filter. */
export async function getPublicCollection<T extends CollectionName>(name: T) {
  return getCollection(name, (entry) => isPublic(entry as CollectionEntry<CollectionName>));
}

/** Filter for getStaticPaths(): only published entries get a public page. */
export function publicFilter(entry: CollectionEntry<CollectionName>): boolean {
  return isPublic(entry);
}
