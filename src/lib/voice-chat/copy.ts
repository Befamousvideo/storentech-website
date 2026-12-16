/** Visitor-facing Talk to Sarah copy. Keep leftover-free and no phone numbers. */
export const VOICE_COPY = {
  buttonLabel: "Talk to Sarah",
  explainerTitle: "Talk to Sarah",
  explainerBody:
    "Your browser will ask for microphone access so Sarah, StorenTech's AI assistant, can hear you. Sarah is an AI, not a person, and her voice is computer-generated. Your voice is sent to our voice provider, Vapi, and the speech, AI, and voice services it uses, to understand you and reply. We save a text transcript of the conversation with your typed messages. This website voice session is set not to record audio. The voice provider, Vapi, processes audio to run the call under its own terms. Please don't share sensitive information such as health, financial, or ID details. By choosing Continue, you agree to this.",
  privacyLinkLabel: "Privacy Policy",
  continue: "Continue",
  cancel: "Not now",
  connecting: "Connecting",
  listening: "Listening",
  speaking: "Sarah is speaking",
  muted: "Muted",
  endCall: "End voice",
  mute: "Mute microphone",
  unmute: "Unmute microphone",
  fallbackPermission:
    "Microphone access was not granted. Keep typing here and I will still answer.",
  fallbackWebrtc:
    "Voice is not available in this browser. Keep typing here and I will still answer.",
  fallbackNetwork:
    "Voice could not connect just now. Keep typing here and I will still answer.",
  fallbackProvider:
    "Voice is unavailable just now. Keep typing here and I will still answer.",
  fallbackCap:
    "Voice is paused for today. Keep typing here and I will still answer.",
} as const;

export function fallbackForVoiceError(code: string) {
  if (code === "permission_denied") return VOICE_COPY.fallbackPermission;
  if (code === "no_webrtc") return VOICE_COPY.fallbackWebrtc;
  if (code === "network") return VOICE_COPY.fallbackNetwork;
  if (code === "cap") return VOICE_COPY.fallbackCap;
  return VOICE_COPY.fallbackProvider;
}
