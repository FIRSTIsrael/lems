export const minimumQueryLength = 2;

export function normalizeQuery(query: string) {
  return query.trim().replace(/^#\s*(\d+)$/, '$1');
}
