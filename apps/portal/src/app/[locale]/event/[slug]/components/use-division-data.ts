import useSWR, { unstable_serialize, useSWRConfig } from 'swr';
import { swrFetcher } from '@lems/shared';
import type { EventDetailsDivision } from '@lems/types/api/portal';
import { liveEventOptions } from '../../../hooks/use-realtime-data';

interface DivisionResult<T> {
  value: T | undefined;
  failed: boolean;
}

export function useDivisionData<T>(
  divisions: EventDetailsDivision[],
  path: string,
  enabled = true
) {
  const { cache } = useSWRConfig();
  const urls = divisions.map(division => '/portal/divisions/' + division.id + '/' + path);
  const key = enabled ? ['division-data', ...urls] : null;
  return useSWR(
    key,
    () => {
      // The ordered URLs in the key keep each fallback tied to its own division and endpoint.
      const previous: DivisionResult<T>[] | undefined = cache.get(unstable_serialize(key))?.data;
      return Promise.all(
        urls.map(async (url, index): Promise<DivisionResult<T>> => {
          try {
            return { value: (await swrFetcher(url)) as T, failed: false };
          } catch {
            return { value: previous?.[index].value, failed: true };
          }
        })
      );
    },
    liveEventOptions
  );
}
