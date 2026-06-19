-- AlterTable user
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "locale" TEXT NOT NULL DEFAULT 'ar';

-- AlterTable subscription
ALTER TABLE "subscription" ADD COLUMN IF NOT EXISTS "trialEndsAt" TIMESTAMP(3);
ALTER TABLE "subscription" ADD COLUMN IF NOT EXISTS "couponCode" TEXT;

-- CreateEnum KitType
DO $$ BEGIN
    CREATE TYPE "KitType" AS ENUM ('BOOKING', 'LMS', 'ECOMMERCE', 'MARKETPLACE', 'CRM');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- CreateTable notification
CREATE TABLE IF NOT EXISTS "notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'info',
    "read" BOOLEAN NOT NULL DEFAULT false,
    "href" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable webhook_endpoint
CREATE TABLE IF NOT EXISTS "webhook_endpoint" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "events" TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "webhook_endpoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable webhook_delivery
CREATE TABLE IF NOT EXISTS "webhook_delivery" (
    "id" TEXT NOT NULL,
    "endpointId" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "statusCode" INTEGER,
    "success" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "webhook_delivery_pkey" PRIMARY KEY ("id")
);

-- CreateTable data_export_request
CREATE TABLE IF NOT EXISTS "data_export_request" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "fileUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "data_export_request_pkey" PRIMARY KEY ("id")
);

-- CreateTable kit_module
CREATE TABLE IF NOT EXISTS "kit_module" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "kitType" "KitType" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kit_module_pkey" PRIMARY KEY ("id")
);

-- CreateTable ai_conversation
CREATE TABLE IF NOT EXISTS "ai_conversation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT,
    "title" TEXT NOT NULL DEFAULT 'محادثة جديدة',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ai_conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable ai_message
CREATE TABLE IF NOT EXISTS "ai_message" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ai_message_pkey" PRIMARY KEY ("id")
);

-- Indexes & FKs (simplified)
CREATE INDEX IF NOT EXISTS "notification_userId_read_idx" ON "notification"("userId", "read");
CREATE UNIQUE INDEX IF NOT EXISTS "kit_module_organizationId_kitType_key" ON "kit_module"("organizationId", "kitType");
