import { describe, expect, it } from "vitest";
import { localAiSettingsAllowed } from "./local-ai-settings";
describe("desktop credential origin check", () => {
  it("accepts the actual desktop origin regardless of the internal Next bind address", () => {
    expect(localAiSettingsAllowed("127.0.0.1:60000", "http://127.0.0.1:60000", "http://127.0.0.1:60000")).toBe(true);
    expect(localAiSettingsAllowed("localhost:62101", "http://localhost:62101", "http://localhost:62101")).toBe(true);
    expect(localAiSettingsAllowed("[::1]:62101", "http://[::1]:62101")).toBe(true);
  });
  it("rejects remote hosts, cross-origin requests, port mismatches and missing origin", () => {
    expect(localAiSettingsAllowed("evil.example:60000", "http://evil.example:60000")).toBe(false);
    expect(localAiSettingsAllowed("127.0.0.1:60000", "https://evil.example")).toBe(false);
    expect(localAiSettingsAllowed("127.0.0.1:60000", "http://127.0.0.1:60001")).toBe(false);
    expect(localAiSettingsAllowed("127.0.0.1:60000", "http://127.0.0.1:60000", "http://127.0.0.1:62101")).toBe(false);
    expect(localAiSettingsAllowed("127.0.0.1:60000", null)).toBe(false);
  });
});
