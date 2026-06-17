"use client";

import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Job } from "@/lib/jobs";
import { cn } from "@/lib/utils";

export type JobFormValues = {
  company: string;
  title: string;
  jd: string;
};

type JobFormModalProps = {
  open: boolean;
  mode: "create" | "edit";
  job?: Job;
  onClose: () => void;
  onSubmit: (values: JobFormValues) => void;
};

const emptyForm: JobFormValues = {
  company: "",
  title: "",
  jd: "",
};

function getInitialForm(mode: "create" | "edit", job?: Job): JobFormValues {
  if (mode === "edit" && job) {
    return {
      company: job.company,
      title: job.title,
      jd: job.jd,
    };
  }

  return emptyForm;
}

export function JobFormModal({
  open,
  mode,
  job,
  onClose,
  onSubmit,
}: JobFormModalProps) {
  if (!open) {
    return null;
  }

  return (
    <JobFormModalContent
      key={`${mode}-${job?.id ?? "create"}`}
      mode={mode}
      job={job}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function JobFormModalContent({
  mode,
  job,
  onClose,
  onSubmit,
}: Omit<JobFormModalProps, "open">) {
  const [form, setForm] = useState<JobFormValues>(() =>
    getInitialForm(mode, job),
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof JobFormValues, string>>
  >({});

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleClose]);

  const updateField = (field: keyof JobFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof JobFormValues, string>> = {};

    if (!form.company.trim()) {
      nextErrors.company = "请输入目标公司";
    }

    if (!form.title.trim()) {
      nextErrors.title = "请输入岗位名称";
    }

    if (!form.jd.trim()) {
      nextErrors.jd = "请输入岗位 JD 文本";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    onSubmit({
      company: form.company.trim(),
      title: form.title.trim(),
      jd: form.jd.trim(),
    });
    onClose();
  };

  const isEdit = mode === "edit";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="关闭对话框"
        className="absolute inset-0 bg-black/40"
        onClick={handleClose}
      />
      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-background p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {isEdit ? "编辑岗位 JD" : "新建求职岗位"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isEdit
                ? "修改目标公司、岗位名称或 JD 文本，保存后立即生效。"
                : "填写目标公司与岗位信息，创建后可进入工作台继续准备。"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-5">
          <Field
            id={`${mode}-company`}
            label="目标公司"
            required
            value={form.company}
            error={errors.company}
            placeholder="例如：字节跳动"
            onChange={(value) => updateField("company", value)}
          />
          <Field
            id={`${mode}-title`}
            label="岗位名称"
            required
            value={form.title}
            error={errors.title}
            placeholder="例如：商业化产品运营实习生"
            onChange={(value) => updateField("title", value)}
          />
          <Field
            id={`${mode}-jd`}
            label="岗位 JD 文本"
            required
            multiline
            rows={8}
            value={form.jd}
            error={errors.jd}
            placeholder="请粘贴或输入完整岗位 JD..."
            onChange={(value) => updateField("jd", value)}
          />
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <Button variant="outline" onClick={handleClose}>
            取消
          </Button>
          <Button
            className="rounded-full bg-[#3D5229] px-6 text-white hover:bg-[#3D5229]/90"
            onClick={handleSubmit}
          >
            {isEdit ? "保存修改" : "创建岗位"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  required,
  value,
  error,
  placeholder,
  multiline,
  rows = 4,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  error?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  onChange: (value: string) => void;
}) {
  const inputClassName = cn(
    "w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none transition-colors",
    "focus:border-primary focus:ring-2 focus:ring-primary/20",
    error ? "border-destructive" : "border-border",
  );

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClassName, "resize-none leading-relaxed")}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={inputClassName}
        />
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
