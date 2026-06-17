import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  createJobUpdatedAt,
  type Job,
  type JobStatus,
} from "@/lib/jobs";
import type { WorkspaceFeatureId } from "@/stores/workspace-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

type NewJobInput = {
  company: string;
  title: string;
  jd: string;
  baseLocation?: string;
};

type JobsState = {
  jobs: Job[];
  addJob: (input: NewJobInput) => Job;
  updateJob: (id: string, partial: Partial<Job>) => void;
  deleteJob: (id: string) => void;
};

function createJobId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeJob(job: Job): Job {
  return {
    ...job,
    lastActiveFeature: job.lastActiveFeature ?? null,
    hasInterviewed: job.hasInterviewed ?? job.status === "面试中",
    generatedResults: job.generatedResults ?? {},
  };
}

function mergeJobUpdate(job: Job, partial: Partial<Job>): Job {
  const hasInterviewed =
    job.hasInterviewed || partial.status === "面试中";

  return normalizeJob({ ...job, ...partial, hasInterviewed });
}

function syncWorkspaceJob(jobId: string, partial: Partial<Job>) {
  const workspace = useWorkspaceStore.getState();

  if (workspace.currentJob?.id !== jobId) {
    return;
  }

  const updatedJob = useJobsStore
    .getState()
    .jobs.find((job) => job.id === jobId);

  if (!updatedJob) {
    return;
  }

  useWorkspaceStore.setState({
    currentJob: updatedJob,
    currentJD: partial.jd ?? workspace.currentJD,
  });
}

function clearWorkspaceJob(jobId: string) {
  const workspace = useWorkspaceStore.getState();

  if (workspace.currentJob?.id !== jobId) {
    return;
  }

  useWorkspaceStore.setState({
    currentJob: null,
    currentJD: "",
    activeFeature: null,
    chatRequestId: 0,
    forceRegenerate: false,
  });
}

export const useJobsStore = create<JobsState>()(
  persist(
    (set) => ({
      jobs: [],

      addJob: (input) => {
        const job: Job = {
          id: createJobId(),
          company: input.company.trim(),
          title: input.title.trim(),
          jd: input.jd.trim(),
          baseLocation: input.baseLocation?.trim() ?? "",
          status: "投递中" satisfies JobStatus,
          updatedAt: createJobUpdatedAt(),
          lastActiveFeature: null,
          hasInterviewed: false,
          generatedResults: {},
        };

        set((state) => ({
          jobs: [job, ...state.jobs],
        }));

        return job;
      },

      updateJob: (id, partial) => {
        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.id === id ? mergeJobUpdate(job, partial) : job,
          ),
        }));
        syncWorkspaceJob(id, partial);
      },

      deleteJob: (id) => {
        set((state) => ({
          jobs: state.jobs.filter((job) => job.id !== id),
        }));
        clearWorkspaceJob(id);
      },
    }),
    {
      name: "offerring-jobs",
      merge: (persistedState, currentState) => {
        const persisted = persistedState as JobsState | undefined;

        return {
          ...currentState,
          ...persisted,
          jobs: (persisted?.jobs ?? currentState.jobs).map(normalizeJob),
        };
      },
    },
  ),
);

export function updateJobLastActiveFeature(
  jobId: string,
  featureId: WorkspaceFeatureId,
) {
  useJobsStore.getState().updateJob(jobId, {
    lastActiveFeature: featureId,
    updatedAt: createJobUpdatedAt(),
  });
}

export function getJobGeneratedResult(
  jobId: string,
  featureId: WorkspaceFeatureId,
): string | null {
  const job = useJobsStore.getState().jobs.find((item) => item.id === jobId);
  const cached = job?.generatedResults?.[featureId]?.trim();

  return cached || null;
}

export function saveJobGeneratedResult(
  jobId: string,
  featureId: WorkspaceFeatureId,
  content: string,
) {
  const job = useJobsStore.getState().jobs.find((item) => item.id === jobId);

  if (!job) {
    return;
  }

  useJobsStore.getState().updateJob(jobId, {
    generatedResults: {
      ...job.generatedResults,
      [featureId]: content,
    },
  });
}
