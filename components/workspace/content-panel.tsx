"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

import { CopyButton } from "@/components/copy-button";
import { MarkdownOutput } from "@/components/workspace/markdown-output";
import { Button } from "@/components/ui/button";
import { getWorkspaceReadyState, useWorkspaceReady } from "@/hooks/use-workspace-ready";
import { buildFeaturePrompt } from "@/lib/workspace-prompts";
import {
  getJobGeneratedResult,
  saveJobGeneratedResult,
} from "@/stores/jobs-store";
import {
  useWorkspaceStore,
  WORKSPACE_FEATURES,
  type WorkspaceFeatureId,
} from "@/stores/workspace-store";

type ChatStatus = "idle" | "loading" | "streaming" | "error";

const toolbarButtonClassName =
  "h-8 min-w-[7.25rem] rounded-full bg-[#C5D4BC] px-4 text-sm font-medium text-white hover:bg-[#B5C4AC] disabled:opacity-50 disabled:hover:bg-[#C5D4BC]";

export function ContentPanel() {
  const isReady = useWorkspaceReady();
  const currentJob = useWorkspaceStore((state) => state.currentJob);
  const activeFeature = useWorkspaceStore((state) => state.activeFeature);
  const chatRequestId = useWorkspaceStore((state) => state.chatRequestId);
  const regenerateChat = useWorkspaceStore((state) => state.regenerateChat);

  const [status, setStatus] = useState<ChatStatus>("idle");
  const [content, setContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeLabel = WORKSPACE_FEATURES.find(
    (feature) => feature.id === activeFeature,
  )?.label;

  const fetchChat = useCallback(
    async (featureId: WorkspaceFeatureId, jobId: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus("loading");
      setContent("");
      setIsEditing(false);
      setEditDraft("");
      setErrorMessage("");

      const { currentJD, companyName, defaultResume, isReady: ready } =
        getWorkspaceReadyState();

      if (!ready) {
        return;
      }

      const prompt = buildFeaturePrompt(featureId, {
        companyName,
        jd: currentJD,
      });

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt,
            jd: featureId === "job-details" ? undefined : currentJD,
            resume: defaultResume,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const errorBody = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(errorBody?.error ?? "请求失败，请稍后重试");
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error("无法读取响应流");
        }

        setStatus("streaming");
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          accumulated += decoder.decode(value, { stream: true });
          setContent(accumulated);
        }

        setStatus("idle");
        saveJobGeneratedResult(jobId, featureId, accumulated);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "生成失败，请稍后重试",
        );
      }
    },
    [],
  );

  useEffect(() => {
    if (!isReady || !activeFeature || !currentJob) {
      return;
    }

    const shouldForceRegenerate = useWorkspaceStore.getState().forceRegenerate;

    if (shouldForceRegenerate) {
      useWorkspaceStore.setState({ forceRegenerate: false });
    }

    abortRef.current?.abort();
    setIsEditing(false);
    setEditDraft("");
    setErrorMessage("");

    const cached = getJobGeneratedResult(currentJob.id, activeFeature);

    if (!shouldForceRegenerate && cached) {
      setContent(cached);
      setStatus("idle");
      return;
    }

    void fetchChat(activeFeature, currentJob.id);
  }, [chatRequestId, activeFeature, currentJob?.id, isReady, fetchChat]);

  useEffect(() => {
    if (isEditing) {
      textareaRef.current?.focus();
    }
  }, [isEditing]);

  const isGenerating = status === "loading" || status === "streaming";
  const hasContent = content.length > 0;

  const handleEditToggle = () => {
    if (isEditing) {
      setContent(editDraft);
      setIsEditing(false);

      if (currentJob && activeFeature) {
        saveJobGeneratedResult(currentJob.id, activeFeature, editDraft);
      }

      return;
    }

    setEditDraft(content);
    setIsEditing(true);
  };

  return (
    <section className="flex min-h-[480px] flex-1 flex-col rounded-2xl border border-border bg-background p-6">
      <div className="flex justify-end gap-2">
        <CopyButton
          content={isEditing ? editDraft : content}
          disabled={!hasContent || isGenerating}
          className={toolbarButtonClassName}
        />
        <Button
          disabled={!isReady || !activeFeature || isGenerating || !hasContent}
          onClick={handleEditToggle}
          className={toolbarButtonClassName}
        >
          {isEditing ? "保存" : "编辑"}
        </Button>
        <Button
          disabled={!isReady || !activeFeature || isGenerating}
          onClick={regenerateChat}
          className={toolbarButtonClassName}
        >
          重新生成
        </Button>
      </div>

      <div className="mt-6 flex flex-1 flex-col">
        {!isReady ? (
          <div className="flex flex-1 items-center justify-center text-center">
            <p className="max-w-md text-muted-foreground">
              请先确保岗位 JD 与默认简历均已就绪，解锁左侧功能模块。
            </p>
          </div>
        ) : !activeFeature ? (
          <div className="flex flex-1 items-center justify-center text-center">
            <p className="text-muted-foreground">请从左侧选择一个功能模块</p>
          </div>
        ) : status === "loading" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p>正在生成「{activeLabel}」...</p>
          </div>
        ) : status === "error" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <p className="text-destructive">{errorMessage}</p>
            <Button
              variant="outline"
              onClick={regenerateChat}
              className="rounded-full"
            >
              重试
            </Button>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {isEditing ? (
              <textarea
                ref={textareaRef}
                value={editDraft}
                onChange={(event) => setEditDraft(event.target.value)}
                spellCheck={false}
                className="min-h-[320px] w-full flex-1 resize-none overflow-y-auto rounded-xl border border-border bg-background px-4 py-3 text-sm leading-7 whitespace-pre-wrap text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            ) : hasContent ? (
              <div className="relative overflow-y-auto text-left">
                <MarkdownOutput content={content} />
                {status === "streaming" && (
                  <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-emerald-600 align-middle" />
                )}
              </div>
            ) : status === "streaming" ? (
              <div className="prose prose-sm prose-emerald max-w-none">
                <p className="text-muted-foreground">正在接收内容...</p>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                等待生成内容...
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
