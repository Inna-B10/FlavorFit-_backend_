/*
  Warnings:

  - You are about to drop the column `blob_path` on the `recipe_draft_images` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `recipe_draft_images` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `recipe_draft_images` table. All the data in the column will be lost.
  - You are about to drop the column `blob_path` on the `recipe_images` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `recipe_images` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `recipe_images` table. All the data in the column will be lost.
  - You are about to drop the column `blob_path` on the `recipe_step_draft_images` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `recipe_step_draft_images` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `recipe_step_draft_images` table. All the data in the column will be lost.
  - You are about to drop the column `blob_path` on the `recipe_step_images` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `recipe_step_images` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `recipe_step_images` table. All the data in the column will be lost.
  - Added the required column `img_blob_path` to the `recipe_draft_images` table without a default value. This is not possible if the table is not empty.
  - Added the required column `img_url` to the `recipe_draft_images` table without a default value. This is not possible if the table is not empty.
  - Added the required column `img_blob_path` to the `recipe_images` table without a default value. This is not possible if the table is not empty.
  - Added the required column `img_url` to the `recipe_images` table without a default value. This is not possible if the table is not empty.
  - Added the required column `img_blob_path` to the `recipe_step_draft_images` table without a default value. This is not possible if the table is not empty.
  - Added the required column `img_url` to the `recipe_step_draft_images` table without a default value. This is not possible if the table is not empty.
  - Added the required column `img_blob_path` to the `recipe_step_images` table without a default value. This is not possible if the table is not empty.
  - Added the required column `img_url` to the `recipe_step_images` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "recipe_draft_images_recipe_draft_id_position_idx";

-- DropIndex
DROP INDEX "recipe_images_recipe_id_position_idx";

-- DropIndex
DROP INDEX "recipe_step_draft_images_recipe_step_draft_id_position_idx";

-- DropIndex
DROP INDEX "recipe_step_images_recipe_step_id_position_idx";

-- AlterTable
ALTER TABLE "recipe_draft_images" DROP COLUMN "blob_path",
DROP COLUMN "position",
DROP COLUMN "url",
ADD COLUMN     "img_blob_path" TEXT NOT NULL,
ADD COLUMN     "img_position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "img_url" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "recipe_images" DROP COLUMN "blob_path",
DROP COLUMN "position",
DROP COLUMN "url",
ADD COLUMN     "img_blob_path" TEXT NOT NULL,
ADD COLUMN     "img_position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "img_url" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "recipe_step_draft_images" DROP COLUMN "blob_path",
DROP COLUMN "position",
DROP COLUMN "url",
ADD COLUMN     "img_blob_path" TEXT NOT NULL,
ADD COLUMN     "img_url" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "recipe_step_images" DROP COLUMN "blob_path",
DROP COLUMN "position",
DROP COLUMN "url",
ADD COLUMN     "img_blob_path" TEXT NOT NULL,
ADD COLUMN     "img_url" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "recipe_draft_images_recipe_draft_id_img_position_idx" ON "recipe_draft_images"("recipe_draft_id", "img_position");

-- CreateIndex
CREATE INDEX "recipe_images_recipe_id_img_position_idx" ON "recipe_images"("recipe_id", "img_position");

-- CreateIndex
CREATE INDEX "recipe_step_draft_images_recipe_step_draft_id_idx" ON "recipe_step_draft_images"("recipe_step_draft_id");

-- CreateIndex
CREATE INDEX "recipe_step_images_recipe_step_id_idx" ON "recipe_step_images"("recipe_step_id");
