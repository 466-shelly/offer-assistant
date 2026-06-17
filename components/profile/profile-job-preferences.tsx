"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { useJobsHydrated } from "@/hooks/use-jobs-hydrated";
import {
  computePreferenceScores,
  getPreferenceSummary,
  getProfilePersonaTag,
} from "@/lib/job-preferences";
import { cn } from "@/lib/utils";
import { useJobsStore } from "@/stores/jobs-store";

const CHART_PRIMARY = "#198754";
const CHART_FILL = "rgba(25, 135, 84, 0.28)";
const CHART_GRID = "rgba(61, 82, 41, 0.18)";

export function ProfileJobPreferences() {
  const hydrated = useJobsHydrated();
  const jobs = useJobsStore((state) => state.jobs);

  const radarData = computePreferenceScores(jobs);
  const personaTag = getProfilePersonaTag(jobs);
  const summary = getPreferenceSummary(jobs);

  if (!hydrated) {
    return (
      <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-border bg-background p-6 text-muted-foreground">
        加载中...
      </div>
    );
  }

  return (
    <div className="min-h-[280px] rounded-2xl border border-border bg-background p-6">
      <h3 className="text-lg font-bold text-foreground">您的求职偏好</h3>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center">
        <div className="space-y-4">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold tracking-wide text-white shadow-sm",
              "bg-gradient-to-r from-[#3D5229] to-[#198754]",
            )}
          >
            {personaTag}
          </span>
          <p className="text-sm leading-7 text-muted-foreground">{summary}</p>
        </div>

        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
              <PolarGrid stroke={CHART_GRID} />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{
                  fill: "#3D5229",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: "#8BA888", fontSize: 10 }}
                axisLine={false}
                tickCount={5}
              />
              <Radar
                name="求职画像"
                dataKey="score"
                stroke={CHART_PRIMARY}
                fill={CHART_FILL}
                fillOpacity={1}
                strokeWidth={2}
                dot={{
                  r: 3,
                  fill: CHART_PRIMARY,
                  stroke: "#fff",
                  strokeWidth: 1,
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
