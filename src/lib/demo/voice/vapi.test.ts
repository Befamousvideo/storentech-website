import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoVapiProvider, type DemoVapiLike } from "@/lib/demo/voice/vapi";
import type { DemoVoiceStatus } from "@/lib/demo/voice/types";

function mockClient() {
  const listeners = new Map<string, Array<(...args: unknown[]) => void>>();
  const client: DemoVapiLike & {
    emit: (event: string, ...args: unknown[]) => void;
  } = {
    start: vi.fn(async () => null),
    stop: vi.fn(async () => undefined),
    on: vi.fn((event: string, listener: (...args: unknown[]) => void) => {
      const list = listeners.get(event) ?? [];
      list.push(listener);
      listeners.set(event, list);
      return client;
    }),
    emit(event: string, ...args: unknown[]) {
      for (const listener of listeners.get(event) ?? []) listener(...args);
    },
  };
  return client;
}

describe("demo Vapi web provider", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "RTCPeerConnection",
      function RTCPeerConnection() {
        return {};
      },
    );
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn() },
    });
  });

  it("starts with companyName variableValues only", async () => {
    const client = mockClient();
    const statuses: DemoVoiceStatus[] = [];
    const provider = createDemoVapiProvider({
      publicKey: "pk_demo",
      assistantId: "asst_hvac_demo",
      createClient: () => client,
      handlers: { onStatus: (status) => statuses.push(status) },
    });

    await provider.start({
      variableValues: { companyName: "Connected Heating" },
    });
    expect(client.start).toHaveBeenCalledWith("asst_hvac_demo", {
      variableValues: { companyName: "Connected Heating" },
    });
    const overrides = (client.start as ReturnType<typeof vi.fn>).mock.calls[0]?.[1] as
      | Record<string, unknown>
      | undefined;
    expect(overrides).toEqual({
      variableValues: { companyName: "Connected Heating" },
    });
    expect(JSON.stringify(overrides)).not.toMatch(/maxDurationSeconds|model|voice/);

    client.emit("call-start");
    expect(statuses).toContain("connecting");
    expect(statuses).toContain("listening");
    await provider.stop();
    expect(client.stop).toHaveBeenCalled();
  });
});
