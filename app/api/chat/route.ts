import { getDb } from "@/lib/db";
import { anthropic, MODEL } from "@/lib/anthropic";

export const maxDuration = 60;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const conversationId = searchParams.get("conversationId");

  if (!conversationId) {
    return Response.json([]);
  }

  const db = getDb();
  const messages = await db.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    select: { id: true, role: true, content: true },
  });

  return Response.json(messages);
}

export async function POST(req: Request) {
  const { conversationId, message } = await req.json();

  if (!conversationId || !message) {
    return new Response("conversationId and message are required", { status: 400 });
  }

  const db = getDb();

  await db.conversation.upsert({
    where: { id: conversationId },
    create: { id: conversationId },
    update: {},
  });

  const history = await db.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });

  await db.message.create({
    data: { conversationId, role: "user", content: message },
  });

  const messages = [
    ...history.map((m: { role: string; content: string }) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user" as const, content: message },
  ];

  const stream = anthropic.messages.stream({
    model: MODEL,
    max_tokens: 4096,
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      let assistantContent = "";

      for await (const chunk of stream) {
        if (
          chunk.type === "content_block_delta" &&
          chunk.delta.type === "text_delta"
        ) {
          const text = chunk.delta.text;
          assistantContent += text;
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
        }
      }

      await getDb().message.create({
        data: { conversationId, role: "assistant", content: assistantContent },
      });

      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
