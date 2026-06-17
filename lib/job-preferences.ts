import { computeJobStats, type Job } from "@/lib/jobs";

export type PreferenceDimension =
  | "行动力"
  | "面霸潜力"
  | "收割实力"
  | "目标专一性"
  | "履历匹配度";

export type PreferenceRadarPoint = {
  dimension: PreferenceDimension;
  score: number;
  fullMark: 100;
};

const EMPTY_SCORE = 24;

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function getMostFrequentJobTitle(jobs: Job[]): string | null {
  if (jobs.length === 0) {
    return null;
  }

  const counts = new Map<string, number>();

  for (const job of jobs) {
    const title = job.title.trim();
    if (!title) {
      continue;
    }
    counts.set(title, (counts.get(title) ?? 0) + 1);
  }

  if (counts.size === 0) {
    return null;
  }

  let topTitle = "";
  let topCount = 0;

  for (const [title, count] of counts) {
    if (count > topCount) {
      topTitle = title;
      topCount = count;
    }
  }

  return topTitle;
}

export function computePreferenceScores(jobs: Job[]): PreferenceRadarPoint[] {
  if (jobs.length === 0) {
    return [
      { dimension: "行动力", score: EMPTY_SCORE, fullMark: 100 },
      { dimension: "面霸潜力", score: EMPTY_SCORE, fullMark: 100 },
      { dimension: "收割实力", score: EMPTY_SCORE, fullMark: 100 },
      { dimension: "目标专一性", score: EMPTY_SCORE, fullMark: 100 },
      { dimension: "履历匹配度", score: EMPTY_SCORE, fullMark: 100 },
    ];
  }

  const stats = computeJobStats(jobs);
  const total = jobs.length;
  const interviewRate = stats.interviews / total;
  const offerRate = stats.offers / total;
  const activeCount = jobs.filter((job) => job.status !== "已放弃").length;
  const activeRate = activeCount / total;

  const topTitle = getMostFrequentJobTitle(jobs);
  const topTitleCount = topTitle
    ? jobs.filter((job) => job.title.trim() === topTitle).length
    : 0;
  const focusRate = topTitleCount / total;

  const actionScore = clamp((total / 8) * 100);
  const interviewScore = clamp(interviewRate * 75 + stats.interviews * 8);
  const harvestScore = clamp(offerRate * 65 + stats.offers * 18);
  const focusScore = clamp(focusRate * 100);
  const matchScore = clamp(
    interviewRate * 35 + offerRate * 35 + activeRate * 30,
  );

  return [
    { dimension: "行动力", score: actionScore, fullMark: 100 },
    { dimension: "面霸潜力", score: interviewScore, fullMark: 100 },
    { dimension: "收割实力", score: harvestScore, fullMark: 100 },
    { dimension: "目标专一性", score: focusScore, fullMark: 100 },
    { dimension: "履历匹配度", score: matchScore, fullMark: 100 },
  ];
}

export function getProfilePersonaTag(jobs: Job[]): string {
  const stats = computeJobStats(jobs);
  const total = jobs.length;

  if (total === 0) {
    return "蓄力待发的新星";
  }

  const interviewRate = stats.interviews / total;

  if (stats.offers >= 3 && interviewRate >= 0.5) {
    return "全能型六边形战士";
  }

  if (stats.offers >= 2 && interviewRate < 0.45) {
    return "精准狙击手";
  }

  if (stats.offers >= 1 && total <= 5) {
    return "精准狙击手";
  }

  if (interviewRate >= 0.6 && stats.offers === 0) {
    return "面霸预备役";
  }

  if (total >= 8 && interviewRate < 0.25) {
    return "广撒网探索家";
  }

  if (interviewRate >= 0.4 && stats.offers >= 1) {
    return "进击的收割机";
  }

  if (total >= 5) {
    return "勤勉投递达人";
  }

  return "蓄力待发的新星";
}

export function getPreferenceSummary(jobs: Job[]): string {
  if (jobs.length === 0) {
    return "还没有投递记录，去 Offer 速通创建第一个目标岗位，开启你的求职雷达吧！";
  }

  const topTitle = getMostFrequentJobTitle(jobs);

  if (!topTitle) {
    return "你的求职版图正在扩展中，继续向心仪岗位发起冲锋吧！";
  }

  return `你近期非常青睐投递【${topTitle}】，继续保持高昂的战斗力吧！`;
}
