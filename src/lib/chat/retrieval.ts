/**
 * Retrieval decision for Ask a Question.
 *
 * This repo has no pgvector or Chroma. FAQ retrieve is keyword scoring
 * (`src/lib/faq-helper/retrieve.ts`), used for the AI-off matched path.
 * Adding embeddings would grow the prompt and miss the TTFT target.
 * Live answers stay on the compact cached system prompt plus site copy.
 */
export const CHAT_RETRIEVAL_MODE = "compact-cached-prompt" as const;
