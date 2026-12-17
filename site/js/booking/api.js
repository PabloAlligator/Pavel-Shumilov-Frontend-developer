export async function api(path, { method = "GET", body, signal } = {}) {
  let res;
  try {
    res = await fetch("/api" + path, {
      method,
      signal,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "X-Demo-Request": "1",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("network");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || "server_error");
  return data;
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
