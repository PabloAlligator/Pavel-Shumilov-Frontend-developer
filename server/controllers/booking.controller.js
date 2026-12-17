import {
  COOKIE,
  createSession,
  findSession,
  resetSession,
} from "../services/demo-session.service.js";
import {
  snapshot,
  availability,
  reserve,
  changeStatus,
} from "../services/booking.service.js";
import { HttpError } from "../middleware/errors.js";

function readToken(req) {
  return req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(COOKIE + "="))
    ?.slice(COOKIE.length + 1);
}

export function bookingController(db, secure) {
  return {
    async session(req, res) {
      let session = await findSession(db, readToken(req));
      if (!session) {
        const result = await createSession(db);
        session = result.session;
        res.cookie(COOKIE, result.token, {
          httpOnly: true,
          sameSite: "strict",
          secure,
          path: "/api",
          maxAge: 2 * 60 * 60 * 1000,
        });
      }
      res.json(await snapshot(db, session));
    },
    async requireSession(req, res, next) {
      req.demoSession = await findSession(db, readToken(req));
      if (!req.demoSession) throw new HttpError(401, "session_expired");
      next();
    },
    async list(req, res) {
      res.json(await snapshot(db, req.demoSession));
    },
    async availability(req, res) {
      res.json({
        tables: await availability(
          db,
          req.demoSession,
          req.query.date,
          req.query.slot,
        ),
      });
    },
    async create(req, res) {
      const result = await reserve(db, req.demoSession, req.body);
      res.status(result.created ? 201 : 200).json(result.reservation);
    },
    async status(req, res) {
      res.json(
        await changeStatus(
          db,
          req.demoSession,
          req.params.id,
          req.body?.status,
        ),
      );
    },
    async reset(req, res) {
      await resetSession(db, req.demoSession);
      res.json(await snapshot(db, req.demoSession));
    },
  };
}
