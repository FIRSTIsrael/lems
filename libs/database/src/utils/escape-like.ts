/** Escapes the wildcards of a LIKE pattern so that user input matches literally. */
export const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&');
