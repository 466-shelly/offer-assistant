import type { WorkspaceFeatureId } from "@/stores/workspace-store";

export type FeaturePromptContext = {
  companyName: string;
  jd: string;
};

export function buildJobDetailsPrompt(companyName: string, jd: string): string {
  const company = companyName.trim() || "目标公司";
  const jdText = jd.trim();

  return `我正在考虑投递${company}的以下岗位，这是它的JD内容：${jdText}。
请你作为一个资深猎头，首先利用你的知识储备简要概括这家公司的核心业务和行业背景，然后再"翻译"并深度拆解这份JD，屏蔽掉HR的场面话。

请严格按照以下Markdown格式输出：

### 公司背景与业务概述
（客观简练地介绍该公司的核心主营业务、行业地位、代表性产品，以及近期的发展态势或已知的行业风险。）

### 岗位大白话翻译
（用1-2句话概括，这个岗位招进来每天实际干的具体是什么活儿，主要对接哪些人。）

### 核心考核点 (KPI预测)
（根据JD描述推测，该岗位转正或绩效考核的核心指标大概率是什么，比如是看营收、看线索量还是看产研交付力。）

### 💡 隐藏加分项
（JD里哪些词是"虽然没强制要求，但如果有绝对能干掉竞争对手"的隐性需求。）

### ⚠️ 潜在排雷提醒
（基于岗位的常见情况，提醒该岗位可能存在的痛点，如：频繁跨部门沟通、可能背锅、需要强抗压或高频加班等。）`;
}

const STATIC_FEATURE_PROMPTS: Record<
  Exclude<WorkspaceFeatureId, "job-details">,
  string
> = {
  "match-analysis": `请基于提供的岗位 JD 与简历文本，进行「匹配度分析」，包含：
1. 总体匹配度评分（0-100 分）及一句话结论
2. 高度匹配项（技能、经历、项目）
3. 待补强项与风险点
4. 针对性改进建议（按优先级排序）
请客观、具体，避免空泛表述，使用 Markdown 格式。`,

  "resume-optimize": `请基于岗位 JD 与当前简历，给出「简历微调优化」建议，包含：
1. 简历中与 JD 高度相关的亮点（建议保留并强化）
2. 需要改写或补充的模块（工作经历、项目描述、技能关键词等）
3. 可直接替换的优化表述示例（至少 2 处）
4. 排版与投递注意事项
请给出可执行的修改方向，使用 Markdown 格式。`,

  "greeting-script": `请根据岗位 JD 与简历，生成 2-3 条「一键打招呼话术」，适用于 Boss 直聘/猎聘等平台的初次沟通场景。要求：
1. 语气专业、真诚，避免模板感
2. 突出 1-2 个与岗位最相关的经历或技能
3. 每条话术控制在 80-150 字
4. 标注每条话术的适用场景（如：强调实习经历 / 强调项目成果）
使用 Markdown 格式输出。`,

  "self-intro": `请根据岗位 JD 与简历，撰写一份「自我介绍适配」版本，适用于该岗位的面试或沟通场景。要求：
1. 提供 1 分钟版（约 200 字）和 3 分钟版（约 500 字）
2. 结构：开场 → 核心经历 → 与岗位的匹配点 → 结尾意愿表达
3. 语言口语化但专业，突出与 JD 的关联
使用 Markdown 格式，分别标注版本时长。`,

  "interview-bank": `请根据岗位 JD 与简历，生成「全能面试题库」预测，包含：
1. 通用行为面试题（3-5 道）及回答思路提示
2. 岗位专业题（5-8 道，结合 JD 职责）
3. 针对简历项目的深挖题（3-5 道）
4. 每道题附带「回答要点」而非完整答案
使用 Markdown 分级标题组织内容。`,

  "interview-summary": `请根据岗位 JD 与简历，输出一份「面试总结」模板与要点，包含：
1. 该岗位面试的核心考察维度
2. 建议准备的案例与 STAR 结构素材（结合简历）
3. 常见追问及应对思路
4. 面试后复盘 checklist（可勾选清单形式）
使用 Markdown 格式，条理清晰、便于直接使用。`,
};

export function buildFeaturePrompt(
  featureId: WorkspaceFeatureId,
  context: FeaturePromptContext,
): string {
  if (featureId === "job-details") {
    return buildJobDetailsPrompt(context.companyName, context.jd);
  }

  return STATIC_FEATURE_PROMPTS[featureId];
}
