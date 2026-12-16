import { describe, expect, it } from "vitest";
import { classifyVoiceError, hasWebRtcSupport } from "@/lib/voice/capabilities";

describe("voice capabilities", () => {
  it("detects WebRTC from RTCPeerConnection and getUserMedia", () => {
    expect(
      hasWebRtcSupport({
        window: {
          RTCPeerConnection: function RTCPeerConnection() {},
        } as unknown as Window & typeof globalThis,
        navigator: { mediaDevices: { getUserMedia: () => Promise.resolve() } } as unknown as Navigator,
      }),
    ).toBe(true);
    expect(
      hasWebRtcSupport({
        window: {} as Window & typeof globalThis,
        navigator: {} as Navigator,
      }),
    ).toBe(false);
  });

  it("classifies permission, webrtc, and network failures", () => {
    expect(classifyVoiceError(new DOMException("denied", "NotAllowedError")).code).toBe(
      "permission_denied",
    );
    expect(classifyVoiceError("getUserMedia is not supported").code).toBe("no_webrtc");
    expect(classifyVoiceError("ICE connection failed").code).toBe("network");
    expect(classifyVoiceError("assistant timeout").code).toBe("provider");
  });
});
