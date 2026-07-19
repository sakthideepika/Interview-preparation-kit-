import React, { useState, useEffect, useRef, useCallback } from "react";
import { useReactMediaRecorder } from "react-media-recorder";

function useSpeechSynthesis() {
  const [speaking, setSpeaking] = useState(false);
  const synth = typeof window !== "undefined" ? window.speechSynthesis : null;

  const speak = useCallback(
    (text) => {
      if (!synth || !text?.trim()) return;
      const u = new SpeechSynthesisUtterance(text.trim());
      u.rate = 0.95;
      u.pitch = 1;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.cancel();
      synth.speak(u);
    },
    [synth]
  );

  const stop = useCallback(() => {
    if (synth) synth.cancel();
    setSpeaking(false);
  }, [synth]);

  return { speak, stop, speaking };
}

function useSpeechRecognition(onResult) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const t = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join("");
      setTranscript(t);
      onResult?.(t);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    return () => rec.abort();
  }, [onResult]);

  const start = useCallback(() => {
    if (recognitionRef.current) {
      setTranscript("");
      recognitionRef.current.start();
      setListening(true);
    }
  }, []);

  const stop = useCallback(() => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false);
  }, []);

  return { start, stop, listening, transcript };
}

export default function MockInterview({
  questions,
  onBack,
  onFinish,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState("intro"); // intro | question | ended
  const { speak, stop: stopTts, speaking } = useSpeechSynthesis();
  const [userTranscript, setUserTranscript] = useState("");
  const { start: startStt, stop: stopStt, listening, transcript } = useSpeechRecognition(setUserTranscript);

  const {
    status,
    startRecording,
    stopRecording,
    mediaBlobUrl,
    previewStream,
  } = useReactMediaRecorder({
    video: true,
    audio: true,
    askPermissionOnMount: true,
  });

  const isRecording = status === "recording";
  const previewVideoRef = useRef(null);
  const fallbackStreamRef = useRef(null);

  // Use previewStream from react-media-recorder if available
  useEffect(() => {
    if (previewStream && previewVideoRef.current) {
      previewVideoRef.current.srcObject = previewStream;
    }
  }, [previewStream]);

  // Fallback: get camera stream for preview if react-media-recorder doesn't provide one
  useEffect(() => {
    if (!isRecording || previewStream) return;
    let stream = null;
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: false })
      .then((s) => {
        stream = s;
        fallbackStreamRef.current = s;
        if (previewVideoRef.current) previewVideoRef.current.srcObject = s;
      })
      .catch(() => {});
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      fallbackStreamRef.current = null;
    };
  }, [isRecording, previewStream]);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex >= questions.length - 1;

  // Speak current question when phase is question
  useEffect(() => {
    if (phase !== "question" || !currentQuestion) return;
    speak(currentQuestion);
    return () => stopTts();
  }, [phase, currentIndex, currentQuestion]);

  const handleNext = () => {
    stopStt();
    if (isLastQuestion) {
      stopRecording();
      setPhase("ended");
      onFinish?.();
    } else {
      setCurrentIndex((i) => i + 1);
      setUserTranscript("");
      setPhase("question");
    }
  };

  const handleStartInterview = () => {
    startRecording();
    setPhase("question");
    setCurrentIndex(0);
  };

  return (
    <section className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-slate-100">
          Mock interview
        </h2>
        {phase !== "ended" && (
          <button
            type="button"
            onClick={onBack}
            className="text-slate-400 hover:text-slate-200 text-sm"
          >
            ← Back
          </button>
        )}
      </div>

      {phase === "intro" && (
        <div className="rounded-xl bg-surface-light border border-slate-700 p-6 space-y-4">
          <p className="text-slate-300">
            You will see one question at a time. The AI will read each question
            aloud. You can answer using your microphone (speech will be shown
            below). Your camera and microphone will be recorded for replay.
          </p>
          <p className="text-slate-400 text-sm">
            Questions: {questions.length}
          </p>
          <button
            type="button"
            onClick={handleStartInterview}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-medium text-white"
          >
            Start interview
          </button>
        </div>
      )}

      {(phase === "question" || phase === "ended") && phase !== "intro" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl overflow-hidden bg-black border border-slate-700 aspect-video">
              {isRecording ? (
                <video
                  ref={previewVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : mediaBlobUrl && phase === "ended" ? (
                <video
                  src={mediaBlobUrl}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                  {status === "recording" ? "Camera active" : "Preview"}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-surface-light border border-slate-700 p-5 flex flex-col">
              {phase === "question" && currentQuestion && (
                <>
                  <p className="text-slate-300 mb-4 flex-1">
                    {currentQuestion}
                  </p>
                  {speaking && (
                    <p className="text-brand-400 text-sm mb-2">AI is speaking…</p>
                  )}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => (listening ? stopStt() : startStt())}
                      className="py-2 px-3 rounded-lg bg-surface border border-slate-600 text-slate-300 text-sm hover:bg-surface-card"
                    >
                      {listening ? "Stop listening" : "Start speaking (STT)"}
                    </button>
                    {transcript && (
                      <p className="text-slate-400 text-sm max-h-24 overflow-y-auto">
                        You: {transcript}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="mt-4 w-full py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-medium"
                  >
                    {isLastQuestion ? "Finish interview" : "Next question"}
                  </button>
                </>
              )}
              {phase === "ended" && (
                <div className="flex flex-col flex-1 justify-center">
                  <p className="text-slate-400 mb-4">
                    Interview complete. Use the video on the left to watch your
                    replay.
                  </p>
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-full py-2 rounded-lg bg-slate-600 hover:bg-slate-500 text-white font-medium"
                  >
                    Back to report
                  </button>
                </div>
              )}
            </div>
          </div>

          {phase === "ended" && mediaBlobUrl && (
            <div className="rounded-xl bg-surface-light border border-slate-700 p-4">
              <h3 className="font-display font-medium text-slate-200 mb-2">
                Watch replay
              </h3>
              <video
                src={mediaBlobUrl}
                controls
                className="w-full rounded-lg max-h-80 bg-black"
              />
            </div>
          )}
        </>
      )}

      {status === "recording" && (
        <p className="text-amber-400 text-sm text-center">
          Recording in progress…
        </p>
      )}
    </section>
  );
}
