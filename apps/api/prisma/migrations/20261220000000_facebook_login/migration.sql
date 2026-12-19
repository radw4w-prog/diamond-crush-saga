CREATE TABLE "FacebookIdentity" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, CONSTRAINT "FacebookIdentity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE UNIQUE INDEX "FacebookIdentity_userId_key" ON "FacebookIdentity"("userId");
CREATE TABLE "FacebookLoginAttempt" ("id" TEXT NOT NULL PRIMARY KEY, "verifierHash" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'pending', "ticketHash" TEXT, "userId" TEXT, "expiresAt" DATETIME NOT NULL);
CREATE UNIQUE INDEX "FacebookLoginAttempt_ticketHash_key" ON "FacebookLoginAttempt"("ticketHash");
CREATE INDEX "FacebookLoginAttempt_expiresAt_idx" ON "FacebookLoginAttempt"("expiresAt");
