"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { jobStatusStyles } from "@/components/job-status-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { JOB_STATUSES, type JobStatus } from "@/lib/jobs";
import { cn } from "@/lib/utils";

type JobStatusSelectorProps = {
  status: JobStatus;
  onStatusChange: (status: JobStatus) => void;
  className?: string;
};

export function JobStatusSelector({
  status,
  onStatusChange,
  className,
}: JobStatusSelectorProps) {
  const [open, setOpen] = useState(false);

  const handleStatusChange = (value: unknown) => {
    const nextStatus = value as JobStatus;

    if (nextStatus === status) {
      setOpen(false);
      return;
    }

    onStatusChange(nextStatus);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        className={cn(
          "inline-flex shrink-0 items-center gap-0.5 rounded-full outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary/30",
          jobStatusStyles[status],
          className,
        )}
        onClick={(event) => event.stopPropagation()}
        aria-label="更改求职状态"
      >
        <span className="px-3 py-1 text-xs font-semibold tracking-wide">
          {status}
        </span>
        <ChevronDown className="mr-2 size-3.5 opacity-80" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-36"
        onClick={(event) => event.stopPropagation()}
      >
        <DropdownMenuRadioGroup value={status} onValueChange={handleStatusChange}>
          {JOB_STATUSES.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  option === "投递中" && "bg-[#C5D4BC]",
                  option === "面试中" && "bg-[#7A9B76]",
                  option === "Offer" && "bg-[#3D5229]",
                  option === "已放弃" && "bg-[#B0B0B0]",
                )}
              />
              {option}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
