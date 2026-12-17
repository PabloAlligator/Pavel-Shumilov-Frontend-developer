export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError)
    return res.status(error.status).json({ error: error.code });
  if (error.type === "entity.parse.failed")
    return res.status(400).json({ error: "invalid_json" });
  if (error.type === "entity.too.large")
    return res.status(413).json({ error: "body_too_large" });
  // Never send stack traces, database paths or user input back to the browser.
  console.error("Booking API failure:", error.code || error.name);
  return res.status(500).json({ error: "server_error" });
}
