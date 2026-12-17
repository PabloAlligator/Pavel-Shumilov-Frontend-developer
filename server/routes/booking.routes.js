import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { bookingController } from "../controllers/booking.controller.js";
import { HttpError } from "../middleware/errors.js";

export function bookingRoutes(db, secure) {
  const router = Router();
  const c = bookingController(db, secure);
  router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    // Only the same-origin browser UI can issue state-changing requests.
    if (
      !["GET", "HEAD"].includes(req.method) &&
      (req.get("X-Demo-Request") !== "1" ||
        req.get("Sec-Fetch-Site") === "cross-site" ||
        req.get("Sec-Fetch-Site") === "same-site")
    ) {
      throw new HttpError(403, "forbidden");
    }
    next();
  });
  router.use(
    rateLimit({
      windowMs: 60_000,
      limit: 180,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "rate_limit" },
    }),
  );
  router.post(
    "/demo/session",
    rateLimit({
      windowMs: 60_000,
      limit: 30,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "rate_limit" },
    }),
    c.session,
  );
  router.use(c.requireSession);
  router.get("/booking/availability", c.availability);
  router.get("/booking", c.list);
  router.post("/booking", c.create);
  router.patch("/booking/:id/status", c.status);
  router.post("/demo/reset", c.reset);
  return router;
}
