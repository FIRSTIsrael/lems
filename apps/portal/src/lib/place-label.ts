// Events name rooms and tables freely. "2" or "B4" needs its type, but "Judging room 2" doesn't.
export const placeLabel = (type: string, name: string) =>
  name.trim().length > 3 ? name : `${type} ${name}`;
