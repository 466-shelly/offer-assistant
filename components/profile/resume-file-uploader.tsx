"use client";

import { useCallback, useRef, useState } from "react";
import { FileText, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";

import { parseResumeViaApi, isAcceptedResumeFile } from "@/lib/parse-resume-api";
import { cn } from "@/lib/utils";

type ResumeFileUploaderProps = {
  disabled?: boolean;
  onParsed: (text: string, fileName: string) => void;
  className?: string;
};

export function ResumeFileUploader({
  disabled = false,
  onParsed,
  className,
}: ResumeFileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setIsParsing(true);

      try {
        if (!isAcceptedResumeFile(file)) {
          throw new Error("仅支持上传 .pdf 或 .docx 格式的简历文件");
        }

        const text = await parseResumeViaApi(file);
        onParsed(text, file.name);
        toast.success(`已成功解析「${file.name}」`, {
          position: "top-center",
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "简历解析失败，请重试",
          { position: "top-center" },
        );
      } finally {
        setIsParsing(false);
        setIsDragging(false);
      }
    },
    [onParsed],
  );

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      void handleFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (disabled || isParsing) {
      return;
    }

    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={disabled || isParsing ? -1 : 0}
        aria-disabled={disabled || isParsing}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled && !isParsing) {
            setIsDragging(true);
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !isParsing) {
            setIsDragging(true);
          }
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        onClick={() => {
          if (!disabled && !isParsing) {
            inputRef.current?.click();
          }
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200",
          disabled || isParsing
            ? "cursor-not-allowed opacity-60"
            : "hover:border-primary/50 hover:bg-[#F7F9F5]/80",
          isDragging
            ? "border-primary bg-[#F7F9F5] shadow-sm"
            : "border-border bg-background",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          disabled={disabled || isParsing}
          onChange={handleInputChange}
        />

        {isParsing ? (
          <>
            <Loader2 className="size-10 animate-spin text-primary" />
            <p className="mt-4 text-sm font-medium text-foreground">
              正在解析简历文件...
            </p>
          </>
        ) : (
          <>
            <div className="flex size-14 items-center justify-center rounded-full bg-[#E8EDE4]">
              <Upload className="size-6 text-primary" />
            </div>
            <p className="mt-4 text-base font-medium text-foreground">
              拖拽文件到此处，或点击选择文件
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              仅支持 .pdf、.docx 格式，上传后自动提取纯文本
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function ResumeUploadSummary({
  fileName,
  charCount,
  className,
}: {
  fileName?: string;
  charCount: number;
  className?: string;
}) {
  if (charCount <= 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-border bg-background px-4 py-3",
        className,
      )}
    >
      <FileText className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0 text-sm">
        {fileName && (
          <p className="truncate font-medium text-foreground">{fileName}</p>
        )}
        <p className="text-muted-foreground">已提取 {charCount} 字纯文本</p>
      </div>
    </div>
  );
}
