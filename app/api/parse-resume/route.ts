import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function getResumeExtension(fileName: string) {
  const name = fileName.toLowerCase();
  if (name.endsWith(".pdf")) {
    return ".pdf";
  }
  if (name.endsWith(".docx")) {
    return ".docx";
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "未找到上传文件" }, { status: 400 });
    }

    const extension = getResumeExtension(file.name);
    if (!extension) {
      return NextResponse.json(
        { error: "仅支持上传 .pdf 或 .docx 格式的简历文件" },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "文件大小不能超过 10MB" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const text =
      extension === ".pdf"
        ? (await pdfParse(buffer)).text.trim()
        : (await mammoth.extractRawText({ buffer })).value.trim();

    if (!text) {
      return NextResponse.json(
        { error: "未能从文件中提取到文本，请检查文件内容后重试" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      text,
      fileName: file.name,
      charCount: text.length,
    });
  } catch (error) {
    console.error("[/api/parse-resume]", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "简历解析失败，请稍后重试",
      },
      { status: 500 },
    );
  }
}
