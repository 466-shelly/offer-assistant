import { streamText } from "ai";

import { deepseek, DEEPSEEK_CHAT_MODEL } from "@/lib/deepseek";

type ChatRequestBody = {
  prompt?: string;
  jd?: string;
  resume?: string;
};

function buildUserMessage({
  prompt,
  jd,
  resume,
}: Required<Pick<ChatRequestBody, "prompt">> & ChatRequestBody) {
  const sections = [
    `【用户指令】\n${prompt}`,
    jd?.trim() ? `【岗位 JD】\n${jd.trim()}` : null,
    resume?.trim() ? `【简历文本】\n${resume.trim()}` : null,
  ].filter(Boolean);

  return sections.join("\n\n");
}

export async function POST(req: Request) {
  try {
    if (!process.env.DEEPSEEK_API_KEY) {
      return Response.json(
        { error: "DEEPSEEK_API_KEY is not configured" },
        { status: 500 },
      );
    }

    const body = (await req.json()) as ChatRequestBody;
    const { prompt, jd, resume } = body;

    if (!prompt?.trim()) {
      return Response.json({ error: "prompt is required" }, { status: 400 });
    }

    const result = streamText({
      model: deepseek.chat(DEEPSEEK_CHAT_MODEL),
      system:
        "你是 Offerring 求职助手，帮助用户基于岗位 JD 和简历内容进行求职相关分析与输出。请用清晰、专业、有条理的中文回答。",
      messages: [
        {
          role: "user",
          content: buildUserMessage({ prompt: prompt.trim(), jd, resume }),
        },
      ],
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("[/api/chat]", error);

    return Response.json({ error: "Failed to generate response" }, { status: 500 });
  }
}
