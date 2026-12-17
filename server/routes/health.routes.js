import { Router } from "express";
export function healthRoutes(db) {
  const router = Router();
  router.get("/health", async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      await db.$queryRaw`SELECT 1`;
      res.json({ status: "ok" });
    } catch {
      res.status(503).json({ status: "unavailable" });
    }
  });
  return router;
}
