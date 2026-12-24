import { useEffect, useState } from 'react';

/** Cycles through the indexes of a list, moving to the next one every `intervalMs`. */
export const useRotatingIndex = (length: number, intervalMs: number): number => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (length < 2) return;
    const interval = setInterval(() => setIndex(previous => (previous + 1) % length), intervalMs);
    return () => clearInterval(interval);
  }, [length, intervalMs]);

  // The list may have become shorter since the last change
  return length > 0 ? index % length : 0;
};
