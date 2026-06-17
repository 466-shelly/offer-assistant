"use client";

import { useSyncExternalStore } from "react";

import { useResumeStore } from "@/stores/resume-store";

export function useResumeHydrated() {
  return useSyncExternalStore(
    (onStoreChange) => useResumeStore.persist.onFinishHydration(onStoreChange),
    () => useResumeStore.persist.hasHydrated(),
    () => false,
  );
}
