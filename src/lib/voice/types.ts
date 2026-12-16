export type VoiceRole = "user" | "assistant";

export type VoiceStatus =
  | "idle"
  | "connecting"
  | "listening"
  | "speaking"
  | "ended";

export type TranscriptEvent = {
  text: string;
  isFinal: boolean;
  role: VoiceRole;
};

export type VoiceErrorCode =
  | "permission_denied"
  | "no_webrtc"
  | "network"
  | "provider"
  | "ended";

export type VoiceError = {
  code: VoiceErrorCode;
  message: string;
};

export type VoiceProviderHandlers = {
  onTranscript?: (event: TranscriptEvent) => void;
  onSpeaking?: (speaking: boolean) => void;
  onVolume?: (level: number) => void;
  onStatus?: (status: VoiceStatus) => void;
  onError?: (error: VoiceError) => void;
  onEnd?: () => void;
};

export type VoiceStartOptions = {
  maxDurationSeconds?: number;
  muted?: boolean;
  variableValues?: Record<string, string>;
  assistantOverrides?: Record<string, unknown>;
  /** Transient website assistant from /api/voice/session. */
  assistant?: Record<string, unknown>;
  /** Provider-specific session context. Vapi sends this as a system add-message. */
  contextMessage?: string;
};

export interface VoiceProvider {
  start(options?: VoiceStartOptions): Promise<void>;
  stop(): Promise<void>;
  mute(muted: boolean): void;
  isMuted(): boolean;
}
