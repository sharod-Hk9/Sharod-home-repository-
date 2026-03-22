import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { askKnowledgeBase, KnowledgeItem } from "@/lib/claude";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { question } = await req.json();
  if (!question?.trim()) {
    return NextResponse.json({ error: "Question required" }, { status: 400 });
  }

  const [articles, documents] = await Promise.all([
    db.article.findMany({ where: { published: true } }),
    db.document.findMany({ where: { published: true } }),
  ]);

  const items: KnowledgeItem[] = [
    ...articles.map((a) => ({ id: a.id, title: a.title, content: a.content, type: "article" as const, category: a.category })),
    ...documents.map((d) => ({ id: d.id, title: d.title, content: d.content, type: "document" as const, category: d.category })),
  ];

  if (items.length === 0) {
    return NextResponse.json({ answer: "The knowledge base is currently empty. Please check back later." });
  }

  const answer = await askKnowledgeBase(question, items);
  return NextResponse.json({ answer });
}
