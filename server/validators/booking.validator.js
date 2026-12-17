import { HttpError } from "../middleware/errors.js";

export const SLOTS = [
  "12:00",
  "13:30",
  "15:00",
  "16:30",
  "18:00",
  "19:30",
  "21:00",
];
export const TIME_ZONE = "Asia/Krasnoyarsk";

export function dateWindow(firstDate) {
  const start = new Date(firstDate + "T12:00:00Z");
  return Array.from({ length: 7 }, (_, index) => {
    const next = new Date(start);
    next.setUTCDate(start.getUTCDate() + index);
    return next.toISOString().slice(0, 10);
  });
}

export function tomorrow(now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return dateWindow(today)[1];
}

export function validateSlot(date, slot, session) {
  if (!dateWindow(session.firstDate).includes(date) || !SLOTS.includes(slot)) {
    throw new HttpError(400, "invalid_slot");
  }
}

export function validateBooking(body, session) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new HttpError(400, "invalid_data");
  const { guestName, guestCount, tableId, date, slot, requestKey } = body;
  const name =
    typeof guestName === "string" ? guestName.trim().normalize("NFC") : "";
  if (
    name.length < 2 ||
    name.length > 40 ||
    !/^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(name)
  ) {
    throw new HttpError(400, "invalid_name");
  }
  if (
    !Number.isInteger(guestCount) ||
    guestCount < 1 ||
    guestCount > 6 ||
    !Number.isInteger(tableId) ||
    tableId < 1 ||
    tableId > 6
  ) {
    throw new HttpError(400, "invalid_data");
  }
  if (typeof requestKey !== "string" || !/^[a-f0-9-]{36}$/i.test(requestKey))
    throw new HttpError(400, "invalid_data");
  validateSlot(date, slot, session);
  return { guestName: name, guestCount, tableId, date, slot, requestKey };
}
