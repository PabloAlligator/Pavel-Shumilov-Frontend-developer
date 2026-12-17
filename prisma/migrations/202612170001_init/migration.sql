CREATE TABLE "DemoSession" (
  "id" TEXT NOT NULL PRIMARY KEY, "tokenHash" TEXT NOT NULL UNIQUE,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" DATETIME NOT NULL, "firstDate" TEXT NOT NULL
);
CREATE INDEX "DemoSession_expiresAt_idx" ON "DemoSession"("expiresAt");
CREATE TABLE "RestaurantTable" ("id" INTEGER NOT NULL PRIMARY KEY, "capacity" INTEGER NOT NULL CHECK ("capacity" BETWEEN 2 AND 6));
INSERT INTO "RestaurantTable" ("id","capacity") VALUES (1,2),(2,4),(3,2),(4,4),(5,6),(6,4);
CREATE TABLE "Reservation" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "sessionId" TEXT NOT NULL REFERENCES "DemoSession"("id") ON DELETE CASCADE,
  "tableId" INTEGER NOT NULL REFERENCES "RestaurantTable"("id"),
  "guestName" TEXT NOT NULL CHECK (length("guestName") BETWEEN 2 AND 40),
  "guestCount" INTEGER NOT NULL CHECK ("guestCount" BETWEEN 1 AND 6),
  "date" TEXT NOT NULL, "slot" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending','confirmed','rejected')),
  "requestKey" TEXT NOT NULL, "seeded" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("sessionId","requestKey")
);
CREATE INDEX "Reservation_sessionId_date_slot_idx" ON "Reservation"("sessionId","date","slot");
-- The same table cannot be reserved twice for a fixed 90-minute slot.
CREATE UNIQUE INDEX "Reservation_live_slot" ON "Reservation"("sessionId","tableId","date","slot") WHERE "status" IN ('pending','confirmed');
