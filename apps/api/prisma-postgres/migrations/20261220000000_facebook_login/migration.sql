CREATE TABLE "FacebookIdentity" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, CONSTRAINT "FacebookIdentity_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "FacebookIdentity_userId_key" ON "FacebookIdentity"("userId");
ALTER TABLE "FacebookIdentity" ADD CONSTRAINT "FacebookIdentity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE TABLE "FacebookLoginAttempt" ("id" TEXT NOT NULL, "verifierHash" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'pending', "ticketHash" TEXT, "userId" TEXT, "expiresAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "FacebookLoginAttempt_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "FacebookLoginAttempt_ticketHash_key" ON "FacebookLoginAttempt"("ticketHash");
CREATE INDEX "FacebookLoginAttempt_expiresAt_idx" ON "FacebookLoginAttempt"("expiresAt");
