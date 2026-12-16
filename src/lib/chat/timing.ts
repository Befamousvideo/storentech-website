export type ChatTiming = {
  parseMs: number;
  promptMs: number;
  promptChars: number;
  promptTokensEst: number;
  gatewayMs: number;
  gatewayTtftMs: number | null;
  gatewayCalls: number;
  retries: number;
  filterMs: number;
  totalMs: number;
};

export function estimateTokens(chars: number) {
  return Math.ceil(Math.max(0, chars) / 4);
}

export function emptyTiming(): ChatTiming {
  return {
    parseMs: 0,
    promptMs: 0,
    promptChars: 0,
    promptTokensEst: 0,
    gatewayMs: 0,
    gatewayTtftMs: null,
    gatewayCalls: 0,
    retries: 0,
    filterMs: 0,
    totalMs: 0,
  };
}

export function elapsedMs(started: number) {
  return Math.max(0, Math.round(performance.now() - started));
}

export function formatServerTiming(timing: ChatTiming) {
  const parts = [
    `parse;dur=${timing.parseMs}`,
    `prompt;dur=${timing.promptMs};desc="chars=${timing.promptChars} tokens=${timing.promptTokensEst}"`,
    `gateway;dur=${timing.gatewayMs}`,
  ];
  if (timing.gatewayTtftMs != null) {
    parts.push(`ttft;dur=${timing.gatewayTtftMs}`);
  }
  parts.push(`retries;dur=${timing.retries}`);
  parts.push(`filter;dur=${timing.filterMs}`);
  parts.push(`total;dur=${timing.totalMs}`);
  return parts.join(", ");
}
