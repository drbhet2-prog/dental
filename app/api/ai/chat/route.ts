import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { runOpenRouterChat } from "@/lib/ai/openrouter";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { ChatRole } from "@prisma/client";

const chatRequestSchema = z.object({
  sessionId: z.string().optional(),
  lang: z.enum(["ar", "en"]).default("ar"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      })
    )
    .min(1)
    .max(30),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
  const rate = checkRateLimit(ip, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { sessionId, lang, messages } = parsed.data;
    const latestUserMsg = messages[messages.length - 1];

    let activeSessionId = sessionId;
    if (!activeSessionId) {
      const created = await prisma.chatSession.create({
        data: { language: lang },
      });
      activeSessionId = created.id;
    }

    if (latestUserMsg?.role === "user") {
      await prisma.chatMessage.create({
        data: {
          sessionId: activeSessionId,
          role: ChatRole.USER,
          content: latestUserMsg.content,
        },
      });
    }

    const result = await runOpenRouterChat({
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      lang,
    });

    await prisma.chatMessage.create({
      data: {
        sessionId: activeSessionId,
        role: ChatRole.ASSISTANT,
        content: result.reply,
        toolCalls: result.toolResults.length > 0 ? (result.toolResults as object) : undefined,
      },
    });

    return NextResponse.json({
      sessionId: activeSessionId,
      reply: result.reply,
      toolResults: result.toolResults,
      options: result.options ?? null,
    });
  } catch (error) {
    console.error("AI Chat Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to process AI chat request.",
      },
      { status: 500 }
    );
  }
}
