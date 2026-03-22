"use client";
import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
}

interface Document {
  id: string;
  title: string;
  filename: string;
  category: string;
  createdAt: string;
}

export default function KnowledgeBasePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selected, setSelected] = useState<Article | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"articles" | "documents" | "ask">("articles");

  useEffect(() => {
    fetch("/api/knowledge-base")
      .then((r) => r.json())
      .then((d) => {
        setArticles(d.articles ?? []);
        setDocuments(d.documents ?? []);
      });
  }, []);

  async function askQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setAnswer("");
    const res = await fetch("/api/knowledge-base/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await res.json();
    setAnswer(data.answer ?? "No answer found.");
    setAsking(false);
  }

  const filteredArticles = articles.filter(
    (a) =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase())
  );

  const filteredDocs = documents.filter(
    (d) =>
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Knowledge Base</h1>
        <p className="text-gray-500 mb-6">Browse articles, documents, or ask a question.</p>

        <div className="flex gap-2 mb-6">
          {(["articles", "documents", "ask"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSelected(null); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
              }`}
            >
              {tab === "articles" ? "📄 Articles" : tab === "documents" ? "📎 Documents" : "🤖 Ask AI"}
            </button>
          ))}
        </div>

        {activeTab !== "ask" && (
          <input
            type="search"
            placeholder="Search by title or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-4 py-2 mb-6 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm"
          />
        )}

        {activeTab === "articles" && !selected && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredArticles.length === 0 && (
              <p className="text-gray-400 col-span-2 text-center py-10">No articles found.</p>
            )}
            {filteredArticles.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelected(a)}
                className="text-left bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <span className="text-xs font-medium text-indigo-500 uppercase tracking-wide">{a.category}</span>
                <h3 className="font-semibold text-gray-800 mt-1">{a.title}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{a.content.slice(0, 120)}…</p>
              </button>
            ))}
          </div>
        )}

        {activeTab === "articles" && selected && (
          <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm">
            <button onClick={() => setSelected(null)} className="text-sm text-indigo-600 hover:underline mb-4 block">
              ← Back to articles
            </button>
            <span className="text-xs font-medium text-indigo-500 uppercase tracking-wide">{selected.category}</span>
            <h2 className="text-xl font-bold text-gray-900 mt-1 mb-4">{selected.title}</h2>
            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">{selected.content}</div>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-3">
            {filteredDocs.length === 0 && (
              <p className="text-gray-400 text-center py-10">No documents found.</p>
            )}
            {filteredDocs.map((d) => (
              <div key={d.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center gap-4">
                <span className="text-2xl">📎</span>
                <div>
                  <p className="font-medium text-gray-800">{d.title}</p>
                  <p className="text-xs text-gray-400">{d.filename} · {d.category}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "ask" && (
          <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm max-w-2xl">
            <h2 className="font-semibold text-gray-800 mb-2">Ask a Question</h2>
            <p className="text-sm text-gray-500 mb-4">
              Our AI will search the knowledge base and answer your question.
            </p>
            <form onSubmit={askQuestion} className="space-y-3">
              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What would you like to know?"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              />
              <button
                type="submit"
                disabled={asking || !question.trim()}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {asking ? "Thinking…" : "Ask"}
              </button>
            </form>
            {answer && (
              <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                <p className="text-xs font-semibold text-indigo-600 mb-2">AI Answer</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{answer}</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
