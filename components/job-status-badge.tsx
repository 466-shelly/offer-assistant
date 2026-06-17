import { cn } from "@/lib/utils";
import type { JobStatus } from "@/lib/jobs";

export const jobStatusStyles: Record<JobStatus, string> = {
  投递中: "bg-[#C5D4BC] text-[#2F4A2A]",
  面试中: "bg-[#7A9B76] text-white",
  Offer: "bg-[#3D5229] text-white",
  已放弃: "bg-[#B0B0B0] text-white",
};

export function JobStatusBadge({
  status,
  className,
}: {
  status: JobStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide",
        jobStatusStyles[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
