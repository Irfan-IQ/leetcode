-- CreateTable
CREATE TABLE "LeetCodeUser" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "realName" TEXT,
    "avatar" TEXT,
    "country" TEXT,
    "ranking" INTEGER,
    "reputation" INTEGER,
    "lastSyncedAt" DATETIME,
    "syncStatus" TEXT,
    "syncError" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "UserStatistics" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "totalSolved" INTEGER NOT NULL DEFAULT 0,
    "easySolved" INTEGER NOT NULL DEFAULT 0,
    "mediumSolved" INTEGER NOT NULL DEFAULT 0,
    "hardSolved" INTEGER NOT NULL DEFAULT 0,
    "totalEasy" INTEGER NOT NULL DEFAULT 0,
    "totalMedium" INTEGER NOT NULL DEFAULT 0,
    "totalHard" INTEGER NOT NULL DEFAULT 0,
    "totalSubmissions" INTEGER NOT NULL DEFAULT 0,
    "acceptedSubmissions" INTEGER NOT NULL DEFAULT 0,
    "acceptanceRate" REAL,
    "contestRating" REAL,
    "contestsAttended" INTEGER,
    "globalRanking" INTEGER,
    "topPercentage" REAL,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserStatistics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "LeetCodeUser" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserActivity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "activityDate" TEXT NOT NULL,
    "submissionCount" INTEGER NOT NULL,
    CONSTRAINT "UserActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "LeetCodeUser" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserBadge" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "displayName" TEXT,
    "icon" TEXT,
    "description" TEXT,
    "category" TEXT,
    "earnedAt" DATETIME,
    CONSTRAINT "UserBadge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "LeetCodeUser" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SyncLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "username" TEXT,
    "status" TEXT NOT NULL,
    "message" TEXT,
    "durationMs" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "LeetCodeUser_username_key" ON "LeetCodeUser"("username");

-- CreateIndex
CREATE INDEX "LeetCodeUser_ranking_idx" ON "LeetCodeUser"("ranking");

-- CreateIndex
CREATE UNIQUE INDEX "UserStatistics_userId_key" ON "UserStatistics"("userId");

-- CreateIndex
CREATE INDEX "UserActivity_userId_activityDate_idx" ON "UserActivity"("userId", "activityDate");

-- CreateIndex
CREATE UNIQUE INDEX "UserActivity_userId_activityDate_key" ON "UserActivity"("userId", "activityDate");

-- CreateIndex
CREATE INDEX "UserBadge_userId_idx" ON "UserBadge"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserBadge_userId_externalId_key" ON "UserBadge"("userId", "externalId");

-- CreateIndex
CREATE INDEX "SyncLog_userId_createdAt_idx" ON "SyncLog"("userId", "createdAt");
