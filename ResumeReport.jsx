import React from "react";

export default function ResumeReport({ report, onStartMockInterview }) {
  const {
    match_score = 0,
    gaps = [],
    suggestions = [],
    interview_questions = [],
  } = report;

  const scoreColor =
    match_score >= 70
      ? "text-emerald-400"
      : match_score >= 40
      ? "text-amber-400"
      : "text-red-400";

  return (
    <section className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="font-display text-2xl font-semibold text-slate-100">
          Resume report
        </h2>
        <div className="flex items-baseline gap-2">
          <span className="text-slate-400">Match score</span>
          <span className={`text-3xl font-bold ${scoreColor}`}>{match_score}</span>
          <span className="text-slate-400">/ 100</span>
        </div>
      </div>

      {gaps.length > 0 && (
        <div className="rounded-xl bg-surface-light border border-slate-700 p-5">
          <h3 className="font-display font-medium text-slate-200 mb-3">
            Gaps & issues
          </h3>
          <ul className="list-disc list-inside space-y-2 text-slate-300">
            {gaps.map((g, i) => (
              <li key={i}>{g}</li>
            ))}
          </ul>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="rounded-xl bg-surface-light border border-slate-700 p-5">
          <h3 className="font-display font-medium text-slate-200 mb-3">
            Suggestions
          </h3>
          <ul className="list-disc list-inside space-y-2 text-slate-300">
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {interview_questions.length > 0 && (
        <div className="rounded-xl bg-surface-light border border-slate-700 p-5">
          <h3 className="font-display font-medium text-slate-200 mb-3">
            Tailored interview questions ({interview_questions.length})
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-slate-300">
            {interview_questions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </div>
      )}

      <button
        type="button"
        onClick={onStartMockInterview}
        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-medium text-white transition-colors"
      >
        Start mock interview
      </button>
    </section>
  );
}
