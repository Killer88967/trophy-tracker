-- CreateEnum
CREATE TYPE "Platform" AS ENUM ('steam', 'psn', 'xbox');

-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "platform" "Platform" NOT NULL,
    "externalId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "coverUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Track" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "locked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Track_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Achievement" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "iconUrl" TEXT,
    "rarity" DOUBLE PRECISION,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "missable" BOOLEAN NOT NULL DEFAULT false,
    "trackId" TEXT,
    "trackOrder" INTEGER,

    CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Guide" (
    "id" TEXT NOT NULL,
    "achievementId" TEXT NOT NULL,
    "steps" TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Guide_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Game_slug_idx" ON "Game"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Game_platform_externalId_key" ON "Game"("platform", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "Game_platform_slug_key" ON "Game"("platform", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Track_gameId_key_key" ON "Track"("gameId", "key");

-- CreateIndex
CREATE INDEX "Achievement_trackId_idx" ON "Achievement"("trackId");

-- CreateIndex
CREATE UNIQUE INDEX "Achievement_gameId_externalId_key" ON "Achievement"("gameId", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "Guide_achievementId_key" ON "Guide"("achievementId");

-- AddForeignKey
ALTER TABLE "Track" ADD CONSTRAINT "Track_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Achievement" ADD CONSTRAINT "Achievement_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Achievement" ADD CONSTRAINT "Achievement_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Guide" ADD CONSTRAINT "Guide_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
