-- CreateTable
CREATE TABLE "LabWallet" (
    "userId" TEXT NOT NULL,
    "openingBalance" INTEGER NOT NULL,
    "balance" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LabWallet_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "LabInventory" (
    "userId" TEXT NOT NULL,
    "item" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "LabInventory_pkey" PRIMARY KEY ("userId","item")
);

-- CreateTable
CREATE TABLE "LabTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "item" TEXT NOT NULL,
    "delta" INTEGER NOT NULL,
    "balanceAfter" INTEGER NOT NULL,
    "quantityAfter" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LabTransaction_userId_createdAt_idx" ON "LabTransaction"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "LabTransaction_userId_idempotencyKey_key" ON "LabTransaction"("userId", "idempotencyKey");

-- AddForeignKey
ALTER TABLE "LabWallet" ADD CONSTRAINT "LabWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabInventory" ADD CONSTRAINT "LabInventory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabTransaction" ADD CONSTRAINT "LabTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

