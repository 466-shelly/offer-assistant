"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

type MarkdownOutputProps = {
  content: string;
  className?: string;
};

export function MarkdownOutput({ content, className }: MarkdownOutputProps) {
  return (
    <div
      className={cn(
        "prose prose-sm prose-emerald max-w-none text-left",
        "prose-headings:font-bold prose-headings:text-[#3D5229]",
        "prose-p:leading-7 prose-li:my-1",
        "prose-blockquote:border-l-emerald-600 prose-blockquote:text-muted-foreground",
        "prose-strong:text-[#2F4A2A] prose-a:text-emerald-700",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
