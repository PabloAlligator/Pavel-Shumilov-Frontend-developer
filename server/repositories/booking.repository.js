export const reservationFields = {
  id: true,
  tableId: true,
  guestName: true,
  guestCount: true,
  date: true,
  slot: true,
  status: true,
  seeded: true,
  createdAt: true,
};

export function listReservations(db, sessionId) {
  return db.reservation.findMany({
    where: { sessionId },
    select: reservationFields,
    orderBy: [{ seeded: "asc" }, { createdAt: "desc" }, { id: "desc" }],
  });
}

export function occupancies(db, sessionId, date, slot) {
  return db.reservation.findMany({
    where: { sessionId, date, slot, status: { in: ["pending", "confirmed"] } },
    select: { tableId: true },
  });
}
