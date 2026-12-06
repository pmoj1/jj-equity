/** Validate the browser's actual Host/Origin, not Next's internal bind URL. */
export function localAiSettingsAllowed(host: string | null, origin: string | null, configuredOrigin?: string): boolean {
  if (!host || !origin) return false;
  try {
    const target = new URL(`http://${host}`);
    if (!["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) || target.host !== host) return false;
    const expected = configuredOrigin ? new URL(configuredOrigin) : target;
    return expected.protocol === "http:" && expected.host === target.host && origin === expected.origin;
  } catch { return false; }
}
