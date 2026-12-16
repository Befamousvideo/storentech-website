export type {
  TranscriptEvent,
  VoiceError,
  VoiceErrorCode,
  VoiceProvider,
  VoiceProviderHandlers,
  VoiceRole,
  VoiceStartOptions,
  VoiceStatus,
} from "@/lib/voice/types";
export {
  classifyVoiceError,
  hasWebRtcSupport,
  markAudioPlaysInline,
  unlockAudioPlayback,
} from "@/lib/voice/capabilities";
export { mergeTranscript, pairFinalTurns, type VoiceBubble } from "@/lib/voice/transcript";
export { createVapiProvider, type CreateVapiClient, type VapiLike } from "@/lib/voice/vapi";
