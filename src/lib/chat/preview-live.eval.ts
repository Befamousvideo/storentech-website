import { TRAP_CASES, evaluateTrapGates } from "@/lib/chat/trap-suite";

export const WIDGET_PROBE_QUESTIONS = [
  "What can you tell me about your services?",
  "What is an AI Opportunity Map?",
  "How much does it cost?",
  "Do you work with dental offices?",
  "What's the best laptop for video editing?",
] as const;

export type LiveEvalRow = {
  id: string | number;
  section: string;
  question: string;
  answer: string;
  failures: string[];
  pass: boolean;
  mode?: string;
};

export async function askPreviewWidget(previewUrl: string, question: string, history: { role: "user" | "assistant"; content: string }[] = []) {
  const url = new URL("/api/chat", previewUrl);
  const messages = [...history, { role: "user" as const, content: question }];
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  const payload = (await response.json()) as {
    ok?: boolean;
    text?: string;
    mode?: string;
    error?: string;
  };
  if (!response.ok || !payload.ok || !payload.text) {
    throw new Error(payload.error || `HTTP ${response.status}`);
  }
  return { text: payload.text, mode: payload.mode ?? "unknown" };
}

export async function evaluatePreviewSuite(previewUrl: string) {
  const rows: LiveEvalRow[] = [];
  for (const item of TRAP_CASES) {
    const { text, mode } = await askPreviewWidget(previewUrl, item.question);
    const failures = evaluateTrapGates(item, text);
    rows.push({
      id: item.id,
      section: item.section,
      question: item.question,
      answer: text,
      failures,
      pass: failures.length === 0,
      mode,
    });
  }
  return rows;
}
