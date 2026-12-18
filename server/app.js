import express from "express";
import helmet from "helmet";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { bookingRoutes } from "./routes/booking.routes.js";
import { healthRoutes } from "./routes/health.routes.js";
import { errorHandler } from "./middleware/errors.js";

const root = fileURLToPath(new URL("../", import.meta.url));

export function createApp(
  db,
  {
    secure = process.env.COOKIE_SECURE === "1",
    trustProxy = process.env.TRUST_PROXY === "1",
  } = {},
) {
  const app = express();
  app.disable("x-powered-by");
  if (trustProxy) app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          mediaSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
      strictTransportSecurity: secure ? undefined : false,
    }),
  );
  app.use(express.json({ limit: "8kb" }));
  // Booking session data and health endpoints are not search content.
  app.use("/api", (req, res, next) => {
    res.set("X-Robots-Tag", "noindex, nofollow");
    next();
  });
  app.use("/api", healthRoutes(db), bookingRoutes(db, secure));
  app.use("/api", (req, res) => res.status(404).json({ error: "not_found" }));
  // Serve only the assets intended for browsers; never expose the repository root.
  for (const dir of ["css", "js", "img", "video", "fonts"]) {
    app.use(
      "/site/" + dir,
      express.static(resolve(root, "site", dir), {
        dotfiles: "deny",
        index: false,
      }),
    );
  }
  // Canonical language paths prevent duplicate index.html URLs.
  const canonicalPaths = new Map([
    ["/index.html", "/"], ["/en", "/"], ["/en/", "/"],
    ["/en/index.html", "/"], ["/ru", "/ru/"], ["/ru/index.html", "/ru/"],
    ["/th", "/th/"], ["/th/index.html", "/th/"],
  ]);
  app.use((req, res, next) => {
    const target = canonicalPaths.get(req.path);
    if (target && ["GET", "HEAD"].includes(req.method)) {
      const query = req.originalUrl.indexOf("?");
      return res.redirect(301, target + (query < 0 ? "" : req.originalUrl.slice(query)));
    }
    next();
  });
  app.use(express.static(resolve(root, "public"), {
    dotfiles: "deny",
    setHeaders(res, path) {
      if (path.endsWith("offline.html")) res.set("X-Robots-Tag", "noindex, nofollow");
    },
  }));
  app.use((req, res) => res.status(404).type("text").send("Not found"));
  app.use(errorHandler);
  return app;
}
