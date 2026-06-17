"use client";

import {
  useWorkspaceStore,
  WORKSPACE_FEATURES,
  type WorkspaceFeatureId,
} from "@/stores/workspace-store";
import { updateJobLastActiveFeature } from "@/stores/jobs-store";
import { useWorkspaceReady } from "@/hooks/use-workspace-ready";
import { cn } from "@/lib/utils";

export function FunctionSidebar() {
  const isReady = useWorkspaceReady();
  const currentJob = useWorkspaceStore((state) => state.currentJob);
  const activeFeature = useWorkspaceStore((state) => state.activeFeature);
  const selectFeature = useWorkspaceStore((state) => state.selectFeature);

  const handleSelect = (featureId: WorkspaceFeatureId) => {
    if (!isReady) {
      return;
    }

    selectFeature(featureId);

    if (currentJob) {
      updateJobLastActiveFeature(currentJob.id, featureId);
    }
  };

  return (
    <aside className="flex w-full shrink-0 flex-col gap-3 lg:w-56">
      {WORKSPACE_FEATURES.map((feature) => {
        const isActive = activeFeature === feature.id;

        return (
          <button
            key={feature.id}
            type="button"
            disabled={!isReady}
            onClick={() => handleSelect(feature.id)}
            className={cn(
              "rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all",
              isReady
                ? "cursor-pointer border-border bg-[#F5F5F5] text-foreground hover:border-primary/30 hover:bg-[#F7F9F5]"
                : "cursor-not-allowed border-border/60 bg-[#F5F5F5]/50 text-foreground/40 opacity-50",
              isActive &&
                isReady &&
                "border-primary/40 bg-[#F7F9F5] text-primary shadow-sm",
            )}
          >
            {feature.label}
          </button>
        );
      })}
    </aside>
  );
}
