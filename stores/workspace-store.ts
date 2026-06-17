import { create } from "zustand";

import type { Job } from "@/lib/jobs";

export const WORKSPACE_FEATURES = [
  { id: "job-details", label: "岗位与公司详情" },
  { id: "match-analysis", label: "匹配度分析" },
  { id: "resume-optimize", label: "简历微调优化" },
  { id: "greeting-script", label: "一键打招呼话术" },
  { id: "self-intro", label: "自我介绍适配" },
  { id: "interview-bank", label: "全能面试题库" },
  { id: "interview-summary", label: "面试总结" },
] as const;

export type WorkspaceFeatureId = (typeof WORKSPACE_FEATURES)[number]["id"];

type WorkspaceState = {
  currentJob: Job | null;
  currentJD: string;
  activeFeature: WorkspaceFeatureId | null;
  chatRequestId: number;
  forceRegenerate: boolean;
  setCurrentJob: (job: Job) => void;
  setCurrentJD: (value: string) => void;
  setActiveFeature: (value: WorkspaceFeatureId | null) => void;
  selectFeature: (value: WorkspaceFeatureId) => void;
  regenerateChat: () => void;
};

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  currentJob: null,
  currentJD: "",
  activeFeature: null,
  chatRequestId: 0,
  forceRegenerate: false,

  setCurrentJob: (job) =>
    set((state) => ({
      currentJob: job,
      currentJD: job.jd,
      activeFeature: (job.lastActiveFeature as WorkspaceFeatureId | null) ?? null,
      chatRequestId: state.chatRequestId + 1,
      forceRegenerate: false,
    })),

  setCurrentJD: (value) => set({ currentJD: value }),

  setActiveFeature: (value) => set({ activeFeature: value }),

  selectFeature: (value) =>
    set((state) => ({
      activeFeature: value,
      chatRequestId: state.chatRequestId + 1,
      forceRegenerate: false,
    })),

  regenerateChat: () =>
    set((state) => ({
      chatRequestId: state.chatRequestId + 1,
      forceRegenerate: true,
    })),
}));
