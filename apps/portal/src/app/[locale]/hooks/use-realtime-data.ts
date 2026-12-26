import useSWR, { type SWRConfiguration } from 'swr';

// The division, team and home views share the same live event refresh policy.
export const liveEventOptions = {
  refreshInterval: 90_000,
  revalidateOnFocus: true,
  revalidateOnReconnect: true
};

export function useRealtimeData<T>(path: string | null, options?: SWRConfiguration<T>) {
  return useSWR<T>(path, { ...liveEventOptions, revalidateOnMount: true, ...options });
}
