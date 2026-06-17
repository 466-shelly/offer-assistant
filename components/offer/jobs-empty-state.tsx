"use client";

import { Briefcase, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

type JobsEmptyStateProps = {
  onCreateClick: () => void;
};

export function JobsEmptyState({ onCreateClick }: JobsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-[#F7F9F5]/60 px-6 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-[#E8EDE4]">
        <Briefcase className="size-7 text-primary" />
      </div>
      <h2 className="mt-6 text-xl font-semibold text-foreground">
        还没有求职岗位
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        点击「新建求职岗位」，添加目标公司、岗位名称与 JD，开始你的 Offer 速通之旅。
      </p>
      <Button
        onClick={onCreateClick}
        className="mt-8 rounded-full bg-[#3D5229] px-6 text-white hover:bg-[#3D5229]/90"
      >
        <Plus className="size-4" />
        新建求职岗位
      </Button>
    </div>
  );
}
