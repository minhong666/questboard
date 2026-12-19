type ManusClientConfig = NonNullable<Window["__MANUS_CONFIG__"]>;

let pendingLoad: Promise<ManusClientConfig> | null = null;

function getConfig(): ManusClientConfig | null {
  const config = typeof window === "undefined" ? undefined : window.__MANUS_CONFIG__;
  return config?.projectId && config.oauthPortalUrl && config.apiUrl && config.apiBrowserKey
    ? config
    : null;
}

/** Load platform-only settings on demand so slow runtime config never blocks the app shell. */
export function loadManusConfig(): Promise<ManusClientConfig> {
  const existing = getConfig();
  if (existing) return Promise.resolve(existing);
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(new Error("Manus runtime configuration is unavailable"));
  }
  if (pendingLoad) return pendingLoad;

  pendingLoad = new Promise<ManusClientConfig>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/api/platform/config.js";
    script.async = true;

    const timeout = window.setTimeout(() => {
      finish(new Error("Manus runtime configuration timed out"));
    }, 10_000);

    const finish = (error?: Error) => {
      window.clearTimeout(timeout);
      script.remove();
      if (error) {
        reject(error);
        return;
      }
      const config = getConfig();
      if (!config) {
        reject(new Error("Manus runtime configuration is incomplete"));
        return;
      }
      resolve(config);
    };

    script.addEventListener("load", () => finish());
    script.addEventListener("error", () =>
      finish(new Error("Failed to load Manus runtime configuration"))
    );
    document.head.appendChild(script);
  }).finally(() => {
    pendingLoad = null;
  });

  return pendingLoad;
}
