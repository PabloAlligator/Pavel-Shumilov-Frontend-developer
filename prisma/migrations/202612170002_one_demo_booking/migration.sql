-- Keep the latest visitor-created request in existing temporary demo sessions.
DELETE FROM "Reservation"
WHERE "seeded" = 0 AND EXISTS (
  SELECT 1 FROM "Reservation" AS newer
  WHERE newer."sessionId" = "Reservation"."sessionId"
    AND newer."seeded" = 0
    AND (
      newer."createdAt" > "Reservation"."createdAt"
      OR (newer."createdAt" = "Reservation"."createdAt" AND newer."id" > "Reservation"."id")
    )
);

-- Each demo session contains two sample requests and at most one visitor request.
CREATE UNIQUE INDEX "Reservation_one_demo_booking"
ON "Reservation" ("sessionId") WHERE "seeded" = 0;
