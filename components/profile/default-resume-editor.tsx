"use client";

import { useCallback } from "react";
import { toast } from "sonner";

import { ResumeFileUploader } from "@/components/profile/resume-file-uploader";
import { useResumeHydrated } from "@/hooks/use-resume-hydrated";
import { useResumeStore } from "@/stores/resume-store";

export function DefaultResumeEditor() {
  const addResume = useResumeStore((state) => state.addResume);
  const hydrated = useResumeHydrated();

  const handleParsed = useCallback(
    (text: string, fileName: string) => {
      addResume(text, fileName);
      toast.success(`已添加「${fileName}」到简历库`, {
        position: "top-center",
      });
    },
    [addResume],
  );

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-[#F7F9F5] p-6">
      <h3 className="text-base font-semibold text-foreground">上传简历</h3>
      <p className="text-sm text-muted-foreground">
        支持 PDF、DOCX 格式。首份上传的简历将自动设为默认，后续可在下方列表中切换。
      </p>
      <ResumeFileUploader disabled={!hydrated} onParsed={handleParsed} />
    </div>
  );
}
