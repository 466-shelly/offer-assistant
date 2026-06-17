"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeftRight } from "lucide-react";
import Link from "next/link";

import {
  ResumeFileUploader,
  ResumeUploadSummary,
} from "@/components/profile/resume-file-uploader";
import { SimpleDialog } from "@/components/workspace/simple-dialog";
import { FunctionSidebar } from "@/components/workspace/function-sidebar";
import { ContentPanel } from "@/components/workspace/content-panel";
import { Button } from "@/components/ui/button";
import { useWorkspaceReady } from "@/hooks/use-workspace-ready";
import { useResumeHydrated } from "@/hooks/use-resume-hydrated";
import {
  selectDefaultResumeContent,
  selectDefaultResumeFileName,
  useResumeStore,
} from "@/stores/resume-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

export function WorkspaceView() {
  const currentJob = useWorkspaceStore((state) => state.currentJob);
  const currentJD = useWorkspaceStore((state) => state.currentJD);
  const setCurrentJD = useWorkspaceStore((state) => state.setCurrentJD);

  const defaultResume = useResumeStore(selectDefaultResumeContent);
  const defaultResumeFileName = useResumeStore(selectDefaultResumeFileName);
  const addResume = useResumeStore((state) => state.addResume);
  const resumeHydrated = useResumeHydrated();

  const isReady = useWorkspaceReady();

  const [jdDialogOpen, setJdDialogOpen] = useState(false);
  const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
  const [jdDraft, setJdDraft] = useState("");

  const openJdDialog = () => {
    setJdDraft(currentJD);
    setJdDialogOpen(true);
  };

  const confirmJd = () => {
    setCurrentJD(jdDraft.trim());
    setJdDialogOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2 text-base text-foreground">
          <div className="flex flex-wrap items-center gap-2">
            <span>· 目标公司：{currentJob?.company ?? "未选择"}</span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeftRight className="size-3.5" />
              更换岗位
            </Link>
          </div>
          <p>· 选取岗位：{currentJob?.title ?? "未选择"}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            onClick={openJdDialog}
            disabled={!currentJob}
            className="rounded-full bg-[#3D5229] px-6 text-white hover:bg-[#3D5229]/90 disabled:opacity-50"
          >
            {currentJD.trim() ? "已输入岗位 JD" : "输入岗位 JD"}
          </Button>
          <Button
            onClick={() => setResumeDialogOpen(true)}
            className="rounded-full bg-[#3D5229] px-6 text-white hover:bg-[#3D5229]/90"
          >
            {defaultResume.trim() ? "已设置简历" : "上传/更新简历"}
          </Button>
        </div>
      </div>

      {!currentJob && (
        <p className="mt-4 text-sm text-muted-foreground">
          请先从{" "}
          <Link href="/" className="text-primary underline underline-offset-4">
            Offer速通
          </Link>{" "}
          选择目标岗位。
        </p>
      )}

      {currentJob && !isReady && (
        <p className="mt-4 text-sm text-muted-foreground">
          请确保岗位 JD 与默认简历均已就绪，左侧功能模块将自动解锁。可在{" "}
          <Link
            href="/profile"
            className="text-primary underline underline-offset-4"
          >
            个人中心
          </Link>{" "}
          上传 PDF 或 DOCX 简历。
        </p>
      )}

      <div className="mt-8 flex flex-col gap-6 lg:flex-row">
        <FunctionSidebar />
        <ContentPanel />
      </div>

      <SimpleDialog
        open={jdDialogOpen}
        title="输入岗位 JD"
        onClose={() => setJdDialogOpen(false)}
        onConfirm={confirmJd}
        confirmLabel="保存 JD"
      >
        <textarea
          value={jdDraft}
          onChange={(event) => setJdDraft(event.target.value)}
          placeholder="请粘贴或输入岗位 JD 内容..."
          rows={10}
          className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm leading-relaxed outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </SimpleDialog>

      <SimpleDialog
        open={resumeDialogOpen}
        title="上传/更新简历"
        onClose={() => setResumeDialogOpen(false)}
        onConfirm={() => setResumeDialogOpen(false)}
        confirmLabel="完成"
      >
        <div className="space-y-4">
          <ResumeFileUploader
            disabled={!resumeHydrated}
            onParsed={(text, fileName) => {
              addResume(text, fileName);
              toast.success(`已添加「${fileName}」到简历库`, {
                position: "top-center",
              });
              setResumeDialogOpen(false);
            }}
          />
          {defaultResume.trim() && (
            <ResumeUploadSummary
              fileName={defaultResumeFileName}
              charCount={defaultResume.trim().length}
            />
          )}
        </div>
      </SimpleDialog>
    </div>
  );
}
