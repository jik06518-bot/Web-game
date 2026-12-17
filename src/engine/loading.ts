// Keep the failure kind independent of the lazy Three.js bundle. The menu
// can offer recovery even when the renderer has never been constructed.
export class LoadFailure extends Error {
  readonly kind: "graphics" | "character" | "motion";
  readonly rig?: number;
  constructor(kind: LoadFailure["kind"], cause?: unknown, rig?: number) {
    super("Could not load " + kind, { cause });
    this.kind = kind;
    this.rig = rig;
  }
}

// Retry one failed transfer outside the normal HTTP and service worker caches.
// A self-contained file has no second network source.
export async function readAsset<T>(
  url: string,
  decode: (bytes: ArrayBuffer) => T | Promise<T>,
): Promise<T> {
  async function attempt(retry: boolean) {
    const response = await fetch(url, retry ? { cache: "reload" } : undefined);
    if (!response.ok) throw Error("HTTP " + response.status);
    return await decode(await response.arrayBuffer());
  }
  try {
    return await attempt(false);
  } catch (error) {
    if (url.startsWith("data:") || navigator.onLine === false) throw error;
    return attempt(true);
  }
}
