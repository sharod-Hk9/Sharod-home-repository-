"use client";
import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";

interface LessonRequest {
  id: string;
  lessonType: string;
  preferredDate: string | null;
  notes: string | null;
  status: string;
  scheduledAt: string | null;
  createdAt: string;
}

const LESSON_TYPES = [
  "One-on-One Coaching",
  "Group Workshop",
  "Strategy Session",
  "Technical Training",
  "Q&A Session",
];

const statusColor: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  scheduled: "bg-green-100 text-green-800",
  completed: "bg-blue-100 text-blue-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function LessonsPage() {
  const [requests, setRequests] = useState<LessonRequest[]>([]);
  const [lessonType, setLessonType] = useState(LESSON_TYPES[0]);
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function loadRequests() {
    const res = await fetch("/api/lessons");
    const data = await res.json();
    setRequests(data.requests ?? []);
  }

  useEffect(() => { loadRequests(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/lessons/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonType, preferredDate, notes }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Failed to submit request");
    } else {
      setSuccess(true);
      setShowForm(false);
      setNotes("");
      setPreferredDate("");
      loadRequests();
      setTimeout(() => setSuccess(false), 4000);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lessons</h1>
            <p className="text-gray-500 mt-1">Request a lesson or view your upcoming sessions.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            {showForm ? "Cancel" : "+ Request Lesson"}
          </button>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 text-sm mb-6">
            ✅ Lesson request submitted! We&apos;ll be in touch to confirm your booking.
          </div>
        )}

        {showForm && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-8">
            <h2 className="font-semibold text-gray-800 mb-4">New Lesson Request</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Type</label>
                <select
                  value={lessonType}
                  onChange={(e) => setLessonType(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                >
                  {LESSON_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Date</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes <span className="text-gray-400">(optional)</span></label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any specific topics or questions you'd like to cover?"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {submitting ? "Submitting…" : "Submit Request"}
              </button>
            </form>
          </div>
        )}

        <div>
          <h2 className="font-semibold text-gray-800 mb-4">Your Requests</h2>
          {requests.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400">
              <p className="text-3xl mb-2">🗓️</p>
              <p>No lesson requests yet. Click &quot;+ Request Lesson&quot; to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-800">{r.lessonType}</p>
                    {r.scheduledAt && (
                      <p className="text-sm text-gray-500 mt-0.5">
                        Scheduled: {new Date(r.scheduledAt).toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
                      </p>
                    )}
                    {!r.scheduledAt && r.preferredDate && (
                      <p className="text-sm text-gray-500 mt-0.5">Preferred: {r.preferredDate}</p>
                    )}
                    {r.notes && <p className="text-xs text-gray-400 mt-1">{r.notes}</p>}
                    <p className="text-xs text-gray-400 mt-1">Submitted {new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColor[r.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
