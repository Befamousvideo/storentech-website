export function hasWebRtcSupport(
  global: Pick<typeof globalThis, "window" | "navigator"> = globalThis,
) {
  const win = (global.window ?? global) as {
    RTCPeerConnection?: unknown;
    webkitRTCPeerConnection?: unknown;
  };
  const rtc =
    typeof win.RTCPeerConnection === "function" ||
    typeof win.webkitRTCPeerConnection === "function";
  const media = Boolean(global.navigator?.mediaDevices?.getUserMedia);
  return rtc && media;
}

function errorText(error: unknown) {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const row = error as { name?: unknown; message?: unknown; code?: unknown };
    const parts = [row.name, row.message, row.code].filter(
      (part) => typeof part === "string" || typeof part === "number",
    );
    if (parts.length) return parts.join(" ");
  }
  try {
    return JSON.stringify(error ?? "");
  } catch {
    return String(error);
  }
}

export function classifyVoiceError(error: unknown): {
  code: "permission_denied" | "no_webrtc" | "network" | "provider";
  message: string;
} {
  const text = errorText(error);
  const lower = text.toLowerCase();
  if (
    /notallowed|permission|denied|securityerror/.test(lower) ||
    /microphone.*(denied|blocked)/.test(lower)
  ) {
    return { code: "permission_denied", message: text };
  }
  if (/webrtc|getusermedia|media devices|notsupported/.test(lower)) {
    return { code: "no_webrtc", message: text };
  }
  if (/network|offline|failed to fetch|ice|connection/.test(lower)) {
    return { code: "network", message: text };
  }
  return { code: "provider", message: text };
}

/** User-gesture audio unlock for iOS Safari (AudioContext + playsinline). */
export async function unlockAudioPlayback(doc: Document = document) {
  const Win = doc.defaultView;
  if (!Win) return;
  const Ctx =
    Win.AudioContext ||
    (Win as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (Ctx) {
    const ctx = new Ctx();
    try {
      await ctx.resume();
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Unlock is best-effort; the provider still starts from the same gesture.
    }
  }
  const audio = doc.createElement("audio");
  audio.setAttribute("playsinline", "true");
  audio.setAttribute("webkit-playsinline", "true");
  audio.muted = true;
  (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
  try {
    await audio.play();
  } catch {
    // Ignore autoplay rejection; start() still runs in the same user gesture.
  }
}

export function markAudioPlaysInline(player: HTMLAudioElement) {
  player.setAttribute("playsinline", "true");
  player.setAttribute("webkit-playsinline", "true");
  (player as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
}
