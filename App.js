import React, { useState } from "react";
import UploadSection from "./components/UploadSection";
import ResumeReport from "./components/ResumeReport";
import MockInterview from "./components/MockInterview";

function App() {
  const [report, setReport] = useState(null);
  const [view, setView] = useState("upload"); // upload | report | interview

  const handleReportReady = (analysisReport) => {
    setReport(analysisReport);
    setView("report");
  };

  const handleStartMockInterview = () => {
    setView("interview");
  };

  const handleBackToReport = () => {
    setView("report");
  };

  const questions = report?.interview_questions?.length
    ? report.interview_questions
    : [];

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-slate-700/50 bg-surface/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="font-display text-xl font-semibold text-slate-100">
            AI Interview Prep Kit
          </h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {view === "upload" && (
          <UploadSection onReportReady={handleReportReady} />
        )}

        {view === "report" && report && (
          <ResumeReport
            report={report}
            onStartMockInterview={handleStartMockInterview}
          />
        )}

        {view === "interview" && (
          <MockInterview
            questions={questions}
            onBack={handleBackToReport}
            onFinish={() => {}}
          />
        )}
      </main>
    </div>
  );
}

export default App;
