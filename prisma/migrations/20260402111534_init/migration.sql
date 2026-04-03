-- CreateTable
CREATE TABLE "Player" (
    "id" SERIAL PRIMARY KEY,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Game" (
    "id" SERIAL PRIMARY KEY,
    "playerIds" TEXT NOT NULL,
    "turnOrderIds" TEXT NOT NULL,
    "winnerId" INTEGER NOT NULL,
    "turnDuration" INTEGER NOT NULL,
    "playedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT "Game_winnerId_fkey" FOREIGN KEY ("winnerId") REFERENCES "Player" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
