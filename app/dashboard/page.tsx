import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Navigation from "@/components/Navigation";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const [articleCount, docCount, recentRequests] = await Promise.all([
    db.article.count({ where: { published: true } }),
    db.document.count({ where: { published: true } }),
    db.lessonRequest.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    scheduled: "bg-green-100 text-green-800",
    completed: "bg-blue-100 text-blue-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Welcome back{session.user.name ? `, ${session.user.name}` : ""}!
        </h1>
        <p className="text-gray-500 mb-8">Here&apos;s what&apos;s available for you.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Link href="/knowledge-base" className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">📚</div>
            <h2 className="font-semibold text-gray-800">Knowledge Base</h2>
            <p className="text-sm text-gray-500 mt-1">
              {articleCount} article{articleCount !== 1 ? "s" : ""} · {docCount} document{docCount !== 1 ? "s" : ""}
            </p>
            <p className="text-indigo-600 text-sm mt-3 font-medium">Browse & ask questions →</p>
          </Link>

          <Link href="/lessons" className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">🗓️</div>
            <h2 className="font-semibold text-gray-800">Book a Lesson</h2>
            <p className="text-sm text-gray-500 mt-1">Schedule your next session</p>
            <p className="text-indigo-600 text-sm mt-3 font-medium">Request a lesson →</p>
          </Link>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="text-3xl mb-3">✅</div>
            <h2 className="font-semibold text-gray-800">My Lessons</h2>
            <p className="text-sm text-gray-500 mt-1">
              {recentRequests.length} recent request{recentRequests.length !== 1 ? "s" : ""}
            </p>
            <Link href="/lessons" className="text-indigo-600 text-sm mt-3 font-medium block">View all →</Link>
          </div>
        </div>

        {recentRequests.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Recent Lesson Requests</h2>
            <div className="space-y-3">
              {recentRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{req.lessonType}</p>
                    <p className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColor[req.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
