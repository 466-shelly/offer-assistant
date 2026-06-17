export type JobStatus = "投递中" | "面试中" | "Offer" | "已放弃";

export const JOB_STATUSES: JobStatus[] = [
  "投递中",
  "面试中",
  "Offer",
  "已放弃",
];

export type Job = {
  id: string;
  company: string;
  title: string;
  baseLocation: string;
  status: JobStatus;
  updatedAt: string;
  jd: string;
  lastActiveFeature: string | null;
  /** 是否曾进入「面试中」状态，用于累计进面统计 */
  hasInterviewed?: boolean;
  /** 各工作台功能模块的 AI 生成结果缓存 */
  generatedResults?: Record<string, string>;
};

export type JobStats = {
  applied: number;
  interviews: number;
  offers: number;
};

export function computeJobStats(jobs: Job[]): JobStats {
  return {
    applied: jobs.length,
    interviews: jobs.filter(
      (job) => job.hasInterviewed || job.status === "面试中",
    ).length,
    offers: jobs.filter((job) => job.status === "Offer").length,
  };
}

export function formatJobUpdatedAt(value: string) {
  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `更新于：${year}-${month}-${day} ${hours}:${minutes}`;
  }

  return `更新于：${value.replace(/\s*更新$/, "")}`;
}

export function createJobUpdatedAt(date = new Date()) {
  return date.toISOString();
}
