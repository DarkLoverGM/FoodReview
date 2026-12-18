"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { sessionQuery } from "@/app/lib/queries";
import { detectLocationSilently } from "@/app/lib/useAutoLocation";
import { useTasteStore } from "./useTasteStore";

// After the first client render: restore the guest state from localStorage, then load the session
// (signed-in user + their likes / saves / ... from the API) with TanStack Query and copy it into the store.
// Also auto-detects the visitor's Vietnam region when locationMode is "auto" (GPS if enabled, else request/agent).
export default function StoreHydrator() {
  const [rehydrated, setRehydrated] = useState(false);
  useEffect(() => {
    void Promise.resolve(useTasteStore.persist.rehydrate()).then(() => setRehydrated(true));
  }, []);

  // Auto-detect region once after rehydration unless the user explicitly picked a location manually
  useEffect(() => {
    if (!rehydrated) return;
    if (useTasteStore.getState().locationMode !== "auto") return;
    let cancelled = false;
    void detectLocationSilently().then((res) => {
      if (cancelled || !res) return;
      if (useTasteStore.getState().locationMode === "auto") {
        useTasteStore.getState().setLocation(res.area, "auto");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [rehydrated]);

  // "always": this mounts when entering the site, e.g. right after logging in on the auth pages
  const { data, isError } = useQuery({ ...sessionQuery, enabled: rehydrated, refetchOnMount: "always" });

  useEffect(() => {
    if (data) useTasteStore.getState().applySession(data);
  }, [data]);

  useEffect(() => {
    // API unreachable on first load: continue as a guest (a loaded session is kept)
    if (isError && useTasteStore.getState().user === undefined) useTasteStore.setState({ user: null });
  }, [isError]);

  return null;
}
