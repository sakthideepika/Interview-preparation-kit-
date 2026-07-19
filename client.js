const API_BASE = "";

export async function analyzeResume(file, jobDescription) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("job_description", jobDescription);

  const res = await fetch(`${API_BASE}/analyze-resume`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Analysis failed");
  }
  return res.json();
}

export async function generateQuestions(file, jobDescription, numQuestions = 5) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("job_description", jobDescription);
  formData.append("num_questions", String(numQuestions));

  const res = await fetch(`${API_BASE}/generate-questions`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Question generation failed");
  }
  const data = await res.json();
  return data.interview_questions || [];
}
