import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type MockScript = {
  src: string;
  async: boolean;
  removed: boolean;
  listeners: Record<string, Array<() => void>>;
  addEventListener: (type: string, listener: () => void) => void;
  remove: () => void;
};

function setupPlatformMocks(initialConfig?: Window["__MANUS_CONFIG__"]) {
  const script: MockScript = {
    src: "",
    async: false,
    removed: false,
    listeners: {},
    addEventListener(type, listener) {
      (this.listeners[type] ??= []).push(listener);
    },
    remove() {
      this.removed = true;
    },
  };
  const head = { appendChild: vi.fn() };
  const windowMock = {
    __MANUS_CONFIG__: initialConfig,
    setTimeout,
    clearTimeout,
  };
  const documentMock = {
    createElement: vi.fn(() => script),
    head,
  };

  vi.stubGlobal("window", windowMock);
  vi.stubGlobal("document", documentMock);
  return { script, head, windowMock };
}

const config = {
  projectId: "questboard-test",
  oauthPortalUrl: "https://auth.example.test",
  apiUrl: "https://api.example.test",
  apiBrowserKey: "browser-key",
};

describe("loadManusConfig", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("returns already-available config without requesting the endpoint", async () => {
    const { head } = setupPlatformMocks(config);
    const { loadManusConfig } = await import("./platform-config");

    await expect(loadManusConfig()).resolves.toEqual(config);
    expect(head.appendChild).not.toHaveBeenCalled();
  });

  it("loads asynchronously on demand and shares one in-flight request", async () => {
    const { script, head, windowMock } = setupPlatformMocks();
    const { loadManusConfig } = await import("./platform-config");

    const first = loadManusConfig();
    const second = loadManusConfig();
    expect(first).toBe(second);
    expect(script.src).toBe("/api/platform/config.js");
    expect(script.async).toBe(true);
    expect(head.appendChild).toHaveBeenCalledTimes(1);

    windowMock.__MANUS_CONFIG__ = config;
    script.listeners.load[0]();
    await expect(first).resolves.toEqual(config);
    expect(script.removed).toBe(true);
  });

  it("rejects cleanly if the platform endpoint fails", async () => {
    const { script } = setupPlatformMocks();
    const { loadManusConfig } = await import("./platform-config");

    const result = loadManusConfig();
    script.listeners.error[0]();
    await expect(result).rejects.toThrow("Failed to load Manus runtime configuration");
  });
});
