import { useState, useEffect } from "react";

const THINKING_PHRASES = [
  "Thinking",
  "Analyzing your question",
  "Looking into it",
  "Searching for answers",
  "Processing",
  "Checking our records",
  "Reviewing details",
  "Working on it",
];

interface TypingIndicatorProps {
  agentType: string | null;
  reasoning: string | null;
}

export function TypingIndicator({ agentType, reasoning }: TypingIndicatorProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [dots, setDots] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((i) => (i + 1) % THINKING_PHRASES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d % 3) + 1);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const agentLabel = agentType
    ? `${agentType.charAt(0).toUpperCase() + agentType.slice(1)} Agent`
    : "AI";

  return (
    <div className="flex items-start gap-3 px-4 py-2">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
        <span className="text-white text-xs font-semibold">AI</span>
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <p className="text-sm text-gray-500">
          <span className="font-medium text-gray-700">{agentLabel}</span>
          {" — "}
          {reasoning ?? THINKING_PHRASES[phraseIndex]}
          {".".repeat(dots)}
        </p>
      </div>
    </div>
  );
}
