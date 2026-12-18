-- CreateTable
CREATE TABLE "ReplayRun" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "engineVersion" INTEGER NOT NULL DEFAULT 1,
    "config" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "score" INTEGER,
    "stars" INTEGER,
    "result" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "ReplayRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReplayRun_userId_createdAt_idx" ON "ReplayRun"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ReplayRun_expiresAt_idx" ON "ReplayRun"("expiresAt");

-- AddForeignKey
ALTER TABLE "ReplayRun" ADD CONSTRAINT "ReplayRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

