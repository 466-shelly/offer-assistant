"use client";

import { useSyncExternalStore } from "react";

import { useJobsStore } from "@/stores/jobs-store";

export function useJobsHydrated() {
  return useSyncExternalStore(
    (onStoreChange) => useJobsStore.persist.onFinishHydration(onStoreChange),
    () => useJobsStore.persist.hasHydrated(),
    () => false,
  );
}
