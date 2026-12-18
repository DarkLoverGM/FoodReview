import { isServer, QueryClient } from "@tanstack/react-query";

// TanStack Query client: a new one for each server render, one shared instance in the browser
// (so code outside React, like the zustand store, can reach the same cache).
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (isServer) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
