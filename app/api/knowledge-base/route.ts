import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [articles, documents] = await Promise.all([
    db.article.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } }),
    db.document.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({ articles, documents });
}
