-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "ProductType" AS ENUM ('SUBSCRIPTION', 'GAME_TOPUP');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AlterTable: products
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "productType" "ProductType" NOT NULL DEFAULT 'SUBSCRIPTION';
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "requiresPlayerId" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "playerIdLabel" JSONB;
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "playerIdPlaceholder" TEXT;

-- AlterTable: order_items
ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "playerAccount" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "products_productType_isPublished_idx" ON "products"("productType", "isPublished");
