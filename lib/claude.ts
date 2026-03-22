import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface KnowledgeItem {
  id: string;
  title: string;
  content: string;
  type: "article" | "document";
  category: string;
}

export async function askKnowledgeBase(
  question: string,
  knowledgeItems: KnowledgeItem[]
): Promise<string> {
  const context = knowledgeItems
    .map(
      (item, i) =>
        `[${i + 1}] ${item.type.toUpperCase()} - ${item.title} (${item.category})\n${item.content}`
    )
    .join("\n\n---\n\n");

  const stream = anthropic.messages.stream({
    model: "claude-opus-4-6",
    max_tokens: 1024,
    thinking: { type: "adaptive" },
    system: `You are a helpful knowledge base assistant. Answer client questions using only the provided knowledge base content. Be concise and cite which articles or documents you're drawing from. If the answer isn't in the knowledge base, say so clearly.`,
    messages: [
      {
        role: "user",
        content: `Knowledge Base:\n\n${context}\n\n---\n\nClient Question: ${question}`,
      },
    ],
  });

  const finalMessage = await stream.finalMessage();
  const textBlock = finalMessage.content.find((b) => b.type === "text");
  return textBlock ? textBlock.text : "I could not find an answer in the knowledge base.";
}
