import test from "node:test";
import assert from "node:assert/strict";
import {
  dateWindow,
  tomorrow,
  validateBooking,
  validateSlot,
} from "../../server/validators/booking.validator.js";

const session = { firstDate: "2026-12-18" };
const valid = {
  guestName: "Alex Morgan",
  guestCount: 4,
  tableId: 4,
  date: session.firstDate,
  slot: "19:30",
  requestKey: crypto.randomUUID(),
};
test("Seven bookable days and correct restaurant timezone", () => {
  assert.deepEqual(dateWindow("2026-12-29"), [
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
    "2027-01-04",
  ]);
  assert.equal(tomorrow(new Date("2026-12-17T18:00:00Z")), "2026-12-19");
});
test("Normalizes valid names, including Thai and Cyrillic", () => {
  assert.equal(
    validateBooking({ ...valid, guestName: "  Иван Петров  " }, session)
      .guestName,
    "Иван Петров",
  );
  assert.equal(
    validateBooking({ ...valid, guestName: "สมชาย" }, session).guestName,
    "สมชาย",
  );
});
test("Rejects injection, invalid dates, slots, capacities and types", () => {
  for (const guestName of ["<script>", "x", "123", "a".repeat(41)]) {
    assert.throws(() => validateBooking({ ...valid, guestName }, session), {
      message: "invalid_name",
    });
  }
  for (const slot of ["19:00", "00:00", null])
    assert.throws(() => validateSlot(valid.date, slot, session), {
      message: "invalid_slot",
    });
  assert.throws(() => validateSlot("2026-02-31", valid.slot, session), {
    message: "invalid_slot",
  });
  for (const guestCount of [0, 7, "4", 1.5])
    assert.throws(() => validateBooking({ ...valid, guestCount }, session), {
      message: "invalid_data",
    });
  assert.throws(() => validateBooking({ ...valid, requestKey: "x" }, session), {
    message: "invalid_data",
  });
});
