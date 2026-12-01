/** Service slugs managed on dedicated admin pages, not the Services list. */
export const STANDALONE_SERVICE_SLUGS = ['laboratory', 'pharmacy'] as const;

export type StandaloneServiceSlug = (typeof STANDALONE_SERVICE_SLUGS)[number];

export function isStandaloneServiceSlug(slug: string | undefined | null): boolean {
  return !!slug && (STANDALONE_SERVICE_SLUGS as readonly string[]).includes(slug);
}
