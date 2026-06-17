"use client";

import { useState } from "react";

import { JobCard } from "@/components/job-card";
import { JobsEmptyState } from "@/components/offer/jobs-empty-state";
import { JobFormModal } from "@/components/offer/job-form-modal";
import { Button } from "@/components/ui/button";
import { useJobsHydrated } from "@/hooks/use-jobs-hydrated";
import { useJobsStore } from "@/stores/jobs-store";

function formatPageUpdatedAt(date: Date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `更新至 ${month}.${day} ${hours}:${minutes}`;
}

export function OfferPageContent() {
  const hydrated = useJobsHydrated();
  const jobs = useJobsStore((state) => state.jobs);
  const addJob = useJobsStore((state) => state.addJob);

  const [modalOpen, setModalOpen] = useState(false);
  const [updatedAtLabel] = useState(() => formatPageUpdatedAt(new Date()));

  const handleCreateJob = (values: {
    company: string;
    title: string;
    jd: string;
  }) => {
    addJob(values);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-4">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Offer速通
          </h1>
          <span className="text-sm text-muted-foreground">{updatedAtLabel}</span>
        </div>
        <Button
          variant="ghost"
          onClick={() => setModalOpen(true)}
          className="text-base font-semibold text-foreground hover:bg-transparent hover:text-primary"
        >
          新建求职岗位
        </Button>
      </div>

      <div className="mt-10">
        {!hydrated ? (
          <div className="flex min-h-[320px] items-center justify-center text-muted-foreground">
            加载中...
          </div>
        ) : jobs.length === 0 ? (
          <JobsEmptyState onCreateClick={() => setModalOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>

      <JobFormModal
        open={modalOpen}
        mode="create"
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateJob}
      />
    </div>
  );
}
