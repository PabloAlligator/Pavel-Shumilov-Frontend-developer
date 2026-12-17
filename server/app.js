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
  app.use(express.static(resolve(root, "public"), { dotfiles: "deny" }));
  app.use((req, res) => res.status(404).type("text").send("Not found"));
  app.use(errorHandler);
  return app;
}
