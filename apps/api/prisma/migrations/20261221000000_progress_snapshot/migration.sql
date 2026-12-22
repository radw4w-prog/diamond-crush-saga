-- Isolated, opt-in backup; existing data is not rewritten.
CREATE TABLE "ProgressSnapshot" (
  "userId" TEXT NOT NULL PRIMARY KEY,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "payload" TEXT NOT NULL,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "ProgressSnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "ProgressSnapshotOp" (
  "userId" TEXT NOT NULL,
  "operationId" TEXT NOT NULL,
  "expectedRevision" INTEGER NOT NULL,
  "appliedRevision" INTEGER NOT NULL,
  "payload" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("userId", "operationId"),
  CONSTRAINT "ProgressSnapshotOp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "ProgressSnapshotOp_userId_createdAt_idx" ON "ProgressSnapshotOp"("userId", "createdAt");
