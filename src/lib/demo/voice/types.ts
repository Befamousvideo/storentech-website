export type DemoVoiceStatus =
  | "idle"
  | "connecting"
  | "listening"
  | "speaking"
  | "ended";

export type DemoVoiceErrorCode =
  | "permission_denied"
  | "no_webrtc"
  | "network"
  | "provider";

export type DemoVoiceError = {
  code: DemoVoiceErrorCode;
  message: string;
};

export type DemoVoiceHandlers = {
  onStatus?: (status: DemoVoiceStatus) => void;
  onSpeaking?: (speaking: boolean) => void;
  onError?: (error: DemoVoiceError) => void;
  onEnd?: () => void;
};

export type DemoVoiceStartOptions = {
  variableValues?: Record<string, string>;
};

export type DemoVoiceProvider = {
  start(options?: DemoVoiceStartOptions): Promise<void>;
  stop(): Promise<void>;
};
