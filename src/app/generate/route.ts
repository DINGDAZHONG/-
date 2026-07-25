import { NextRequest, NextResponse } from "next/server";

type GenerateBody = {
  prompt?: string;
};

export async function POST(request: NextRequest) {
  let body: GenerateBody;

  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const prompt = body.prompt?.trim();
  if (!prompt) {
    return NextResponse.json({ error: "prompt 不能为空" }, { status: 400 });
  }

  // 本地占位实现；可替换为真实模型/后端调用
  await new Promise((resolve) => setTimeout(resolve, 800));

  return NextResponse.json({
    result: `【生成结果】\n\n基于你的提示词：\n「${prompt}」\n\n这里是一段示例文案。接入真实后端后，将返回模型生成内容。`,
  });
}
