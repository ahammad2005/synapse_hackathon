-- Create User table
CREATE TABLE "User" (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'USER',
    balance REAL NOT NULL DEFAULT 0.0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create Challenge table
CREATE TABLE "Challenge" (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "winnerId" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("adminId") REFERENCES "User"(id)
);

-- Create TestCase table
CREATE TABLE "TestCase" (
    id TEXT PRIMARY KEY,
    "challengeId" TEXT NOT NULL,
    input TEXT NOT NULL,
    "expectedOutput" TEXT NOT NULL,
    weight REAL NOT NULL DEFAULT 1.0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("challengeId") REFERENCES "Challenge"(id)
);

-- Create Prompt table
CREATE TABLE "Prompt" (
    id TEXT PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("userId") REFERENCES "User"(id),
    FOREIGN KEY ("challengeId") REFERENCES "Challenge"(id)
);

-- Create Result table
CREATE TABLE "Result" (
    id TEXT PRIMARY KEY,
    "promptId" TEXT NOT NULL,
    "testCaseId" TEXT NOT NULL,
    "rawOutput" TEXT,
    score REAL NOT NULL DEFAULT 0.0,
    similarity REAL NOT NULL DEFAULT 0.0,
    passed BOOLEAN NOT NULL DEFAULT false,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("promptId") REFERENCES "Prompt"(id),
    FOREIGN KEY ("testCaseId") REFERENCES "TestCase"(id)
);

-- Create Score table
CREATE TABLE "Score" (
    id TEXT PRIMARY KEY,
    "promptId" TEXT UNIQUE NOT NULL,
    accuracy REAL NOT NULL DEFAULT 0.0,
    format REAL NOT NULL DEFAULT 0.0,
    consistency REAL NOT NULL DEFAULT 0.0,
    latency INTEGER NOT NULL DEFAULT 0,
    "promptTokens" INTEGER NOT NULL DEFAULT 0,
    "completionTokens" INTEGER NOT NULL DEFAULT 0,
    "totalTokens" INTEGER NOT NULL DEFAULT 0,
    "finalWeighted" REAL NOT NULL DEFAULT 0.0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("promptId") REFERENCES "Prompt"(id)
);
