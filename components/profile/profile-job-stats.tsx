"use client";

import { useJobsHydrated } from "@/hooks/use-jobs-hydrated";
import { computeJobStats } from "@/lib/jobs";
import { cn } from "@/lib/utils";
import { useJobsStore } from "@/stores/jobs-store";

function StatCard({
  label,
  value,
  unit,
  className,
}: {
  label: string;
  value: string | number;
  unit?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl bg-[#8BA888] px-6 py-8 text-white",
        className,
      )}
    >
      <span className="text-sm">{label}</span>
      <span className="mt-3 text-4xl font-bold">
        {value}
        {unit && <span className="ml-1 text-2xl font-bold">{unit}</span>}
      </span>
    </div>
  );
}

export function ProfileJobStats() {
  const hydrated = useJobsHydrated();
  const jobs = useJobsStore((state) => state.jobs);
  const stats = computeJobStats(jobs);

  if (!hydrated) {
    return (
      <div className="flex min-h-[280px] items-center justify-center rounded-2xl bg-[#8BA888]/20 text-muted-foreground">
        加载中...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="您已投递岗位" value={stats.applied} unit="个" />
        <StatCard label="累计进面" value={stats.interviews} unit="次" />
      </div>
      <div className="flex items-center justify-between rounded-2xl bg-[#8BA888] px-8 py-6 text-white">
        <span className="text-base">您已成功斩获</span>
        <span className="text-4xl font-bold">{stats.offers} Offers</span>
      </div>
    </div>
  );
}
