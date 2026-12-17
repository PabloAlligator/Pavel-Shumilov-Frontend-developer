import { randomUUID } from "node:crypto";
import { HttpError } from "../middleware/errors.js";
import {
  validateBooking,
  validateSlot,
  dateWindow,
  SLOTS,
  TIME_ZONE,
} from "../validators/booking.validator.js";
import {
  listReservations,
  occupancies,
  reservationFields,
} from "../repositories/booking.repository.js";

export async function snapshot(db, session) {
  return {
    dates: dateWindow(session.firstDate),
    slots: SLOTS,
    timeZone: TIME_ZONE,
    reservations: await listReservations(db, session.id),
  };
}

export async function availability(db, session, date, slot) {
  validateSlot(date, slot, session);
  const [tables, occupied] = await Promise.all([
    db.restaurantTable.findMany({ orderBy: { id: "asc" } }),
    occupancies(db, session.id, date, slot),
  ]);
  const used = new Set(occupied.map((item) => item.tableId));
  return tables.map((table) => ({ ...table, available: !used.has(table.id) }));
}

export async function reserve(db, session, body) {
  const data = validateBooking(body, session);
  // A database constraint is the last line of defense against parallel bookings.
  try {
    return await db.$transaction(async (tx) => {
      const existing = await tx.reservation.findUnique({
        where: {
          sessionId_requestKey: {
            sessionId: session.id,
            requestKey: data.requestKey,
          },
        },
        select: reservationFields,
      });
      if (existing) {
        const same = [
          "tableId",
          "guestName",
          "guestCount",
          "date",
          "slot",
        ].every((key) => existing[key] === data[key]);
        if (!same) throw new HttpError(409, "request_conflict");
        return { reservation: existing, created: false };
      }
      const table = await tx.restaurantTable.findUnique({
        where: { id: data.tableId },
      });
      if (!table || table.capacity < data.guestCount)
        throw new HttpError(400, "capacity");
      if (
        (await tx.reservation.count({
          where: { sessionId: session.id, seeded: false },
        })) >= 1
      )
        throw new HttpError(409, "demo_limit");
      const taken = await tx.reservation.findFirst({
        where: {
          sessionId: session.id,
          tableId: data.tableId,
          date: data.date,
          slot: data.slot,
          status: { in: ["pending", "confirmed"] },
        },
      });
      if (taken) throw new HttpError(409, "slot_taken");
      const reservation = await tx.reservation.create({
        data: { ...data, id: randomUUID(), sessionId: session.id },
        select: reservationFields,
      });
      return { reservation, created: true };
    });
  } catch (error) {
    if (error.code === "P2002" || error.code === "P2034") {
      const same = await db.reservation.findUnique({
        where: {
          sessionId_requestKey: {
            sessionId: session.id,
            requestKey: data.requestKey,
          },
        },
        select: reservationFields,
      });
      if (
        same &&
        ["tableId", "guestName", "guestCount", "date", "slot"].every(
          (key) => same[key] === data[key],
        )
      )
        return { reservation: same, created: false };
      if (
        await db.reservation.count({
          where: { sessionId: session.id, seeded: false },
        })
      ) {
        throw new HttpError(409, "demo_limit");
      }
      throw new HttpError(409, "slot_taken");
    }
    throw error;
  }
}

export async function changeStatus(db, session, id, status) {
  if (!["confirmed", "rejected"].includes(status))
    throw new HttpError(400, "invalid_status");
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id))
    throw new HttpError(404, "not_found");
  const result = await db.reservation.updateMany({
    where: { id, sessionId: session.id, seeded: false, status: "pending" },
    data: { status },
  });
  if (!result.count) {
    const existing = await db.reservation.findFirst({
      where: { id, sessionId: session.id, seeded: false },
    });
    if (!existing) throw new HttpError(404, "not_found");
    if (existing.status !== status)
      throw new HttpError(409, "invalid_transition");
  }
  return db.reservation.findFirst({
    where: { id, sessionId: session.id },
    select: reservationFields,
  });
}
