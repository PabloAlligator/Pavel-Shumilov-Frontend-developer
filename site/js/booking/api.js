export async function api(path, { method = "GET", body, signal } = {}) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener("abort", cancel, { once: true });
  const timeout = setTimeout(cancel, 12000);
  try {
    let res;
    let data;
    try {
      res = await fetch("/api" + path, {
        method,
        signal: controller.signal,
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "X-Demo-Request": "1",
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      data = await res.json().catch((error) => {
        if (error.name === "AbortError") throw error;
        return null;
      });
    } catch (error) {
      // A newer date or slot cancels the previous request intentionally.
      if (signal?.aborted) throw error;
      throw new Error("network");
    }
    if (!res.ok || !data) throw new Error(data?.error || "server_error");
    return data;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", cancel);
  }
}

export function requestId() {
  // randomUUID requires a secure context; getRandomValues also works on local HTTP.
  return (
    globalThis.crypto.randomUUID?.() ||
    Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (x) =>
      x.toString(16).padStart(2, "0"),
    )
      .join("")
      .replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5")
  );
}
