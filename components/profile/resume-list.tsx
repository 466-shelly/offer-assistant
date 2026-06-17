"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useResumeHydrated } from "@/hooks/use-resume-hydrated";
import { cn } from "@/lib/utils";
import { type ParsedResume, useResumeStore } from "@/stores/resume-store";

function ResumeItem({
  resume,
  onSelect,
  onDelete,
}: {
  resume: ParsedResume;
  onSelect: (resume: ParsedResume) => void;
  onDelete: (resume: ParsedResume) => void;
}) {
  const isDefault = resume.isDefault;

  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-2xl border border-border bg-[#F7F9F5] px-6 py-4",
        !isDefault && "cursor-pointer transition-colors hover:bg-[#EFF3EB]",
      )}
      onClick={() => {
        if (!isDefault) {
          onSelect(resume);
        }
      }}
      onKeyDown={(event) => {
        if (!isDefault && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onSelect(resume);
        }
      }}
      role={isDefault ? undefined : "button"}
      tabIndex={isDefault ? undefined : 0}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="truncate text-base font-medium text-foreground">
          {resume.fileName}
        </span>
        {isDefault && (
          <span className="shrink-0 rounded-full bg-[#E5E5E5] px-3 py-0.5 text-sm text-[#888888]">
            默认简历
          </span>
        )}
      </div>
      <Button
        size="sm"
        className="shrink-0 rounded-full bg-[#3D5229] px-5 text-white hover:bg-[#3D5229]/90"
        onClick={(event) => {
          event.stopPropagation();
          onDelete(resume);
        }}
      >
        删除
      </Button>
    </div>
  );
}

export function ResumeList() {
  const hydrated = useResumeHydrated();
  const resumes = useResumeStore((state) => state.resumes);
  const setDefaultResumeId = useResumeStore((state) => state.setDefaultResumeId);
  const removeResume = useResumeStore((state) => state.removeResume);

  const [setDefaultTarget, setSetDefaultTarget] = useState<ParsedResume | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ParsedResume | null>(null);

  const handleConfirmSetDefault = () => {
    if (!setDefaultTarget) {
      return;
    }

    setDefaultResumeId(setDefaultTarget.id);
    toast.success(`已将「${setDefaultTarget.fileName}」设为默认简历`, {
      position: "top-center",
    });
    setSetDefaultTarget(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) {
      return;
    }

    removeResume(deleteTarget.id);
    toast.success(`已删除「${deleteTarget.fileName}」`, {
      position: "top-center",
    });
    setDeleteTarget(null);
  };

  if (!hydrated) {
    return (
      <div className="py-6 text-center text-sm text-muted-foreground">
        加载中...
      </div>
    );
  }

  if (resumes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        暂无简历，请在上方上传 PDF 或 DOCX 文件。
      </p>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {resumes.map((resume) => (
          <ResumeItem
            key={resume.id}
            resume={resume}
            onSelect={setSetDefaultTarget}
            onDelete={setDeleteTarget}
          />
        ))}
      </div>

      <AlertDialog
        open={setDefaultTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSetDefaultTarget(null);
          }
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>是否设为默认简历？</AlertDialogTitle>
            <AlertDialogDescription>
              设为默认后，工作台将使用「{setDefaultTarget?.fileName}
              」的纯文本内容进行 AI 分析。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#3D5229] text-white hover:bg-[#3D5229]/90"
              onClick={handleConfirmSetDefault}
            >
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除该简历？</AlertDialogTitle>
            <AlertDialogDescription>
              将永久删除「{deleteTarget?.fileName}
              」及其解析内容，此操作不可撤销。
              {deleteTarget?.isDefault && resumes.length > 1 && (
                <span className="mt-2 block">
                  删除后系统将自动把另一份简历设为默认。
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={handleConfirmDelete}
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
