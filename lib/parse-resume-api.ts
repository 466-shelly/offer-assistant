const ACCEPTED_EXTENSIONS = [".pdf", ".docx"] as const;

export function isAcceptedResumeFile(file: File) {
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export async function parseResumeViaApi(file: File): Promise<string> {
  if (!isAcceptedResumeFile(file)) {
    throw new Error("仅支持上传 .pdf 或 .docx 格式的简历文件");
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/parse-resume", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json().catch(() => null)) as {
    text?: string;
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(payload?.error ?? "简历解析失败，请稍后重试");
  }

  if (!payload?.text?.trim()) {
    throw new Error("未能从文件中提取到文本，请检查文件内容后重试");
  }

  return payload.text.trim();
}
