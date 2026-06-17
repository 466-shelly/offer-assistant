"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

export const COPY_SUCCESS_MESSAGE = "✅ 复制成功，快去发起沟通吧！";

type CopyButtonProps = {
  content: string;
  disabled?: boolean;
  className?: string;
  label?: string;
};

export function CopyButton({
  content,
  disabled = false,
  className,
  label = "复制",
}: CopyButtonProps) {
  const isEmpty = !content.trim();

  const handleCopy = async () => {
    if (disabled || isEmpty) {
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      toast.success(COPY_SUCCESS_MESSAGE, {
        position: "top-center",
        duration: 2800,
        icon: null,
        classNames: {
          toast:
            "!border-none !bg-[#3D5229] !text-white shadow-lg !rounded-xl",
          title: "!text-white !text-sm !font-medium",
        },
      });
    } catch {
      toast.error("复制失败，请稍后重试", {
        position: "top-center",
        duration: 2800,
      });
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled || isEmpty}
      onClick={handleCopy}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5",
        "text-sm font-medium text-foreground",
        "transition-all duration-200 ease-out",
        "hover:bg-muted/80 active:scale-[0.98]",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      <Copy className="size-3.5 shrink-0" aria-hidden />
      {label}
    </button>
  );
}
