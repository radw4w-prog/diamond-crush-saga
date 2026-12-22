-- Isolated, opt-in backup; existing data is not rewritten.
CREATE TABLE "ProgressSnapshot" (
  "userId" TEXT NOT NULL,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "payload" TEXT NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProgressSnapshot_pkey" PRIMARY KEY ("userId")
);
CREATE TABLE "ProgressSnapshotOp" (
  "userId" TEXT NOT NULL,
  "operationId" TEXT NOT NULL,
  "expectedRevision" INTEGER NOT NULL,
  "appliedRevision" INTEGER NOT NULL,
  "payload" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProgressSnapshotOp_pkey" PRIMARY KEY ("userId", "operationId")
);
CREATE INDEX "ProgressSnapshotOp_userId_createdAt_idx" ON "ProgressSnapshotOp"("userId", "createdAt");
ALTER TABLE "ProgressSnapshot" ADD CONSTRAINT "ProgressSnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProgressSnapshotOp" ADD CONSTRAINT "ProgressSnapshotOp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
