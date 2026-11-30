-- CreateTable
CREATE TABLE "recipe_draft_images" (
    "recipe_draft_image_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "blob_path" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "recipe_draft_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recipe_draft_images_pkey" PRIMARY KEY ("recipe_draft_image_id")
);

-- CreateTable
CREATE TABLE "recipe_step_draft_images" (
    "recipe_step_draft_image_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "blob_path" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "recipe_step_draft_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recipe_step_draft_images_pkey" PRIMARY KEY ("recipe_step_draft_image_id")
);

-- CreateTable
CREATE TABLE "recipe_images" (
    "recipe_image_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "blob_path" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "recipe_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recipe_images_pkey" PRIMARY KEY ("recipe_image_id")
);

-- CreateTable
CREATE TABLE "recipe_step_images" (
    "recipe_step_image_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "blob_path" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "recipe_step_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recipe_step_images_pkey" PRIMARY KEY ("recipe_step_image_id")
);

-- CreateIndex
CREATE INDEX "recipe_draft_images_recipe_draft_id_position_idx" ON "recipe_draft_images"("recipe_draft_id", "position");

-- CreateIndex
CREATE INDEX "recipe_step_draft_images_recipe_step_draft_id_position_idx" ON "recipe_step_draft_images"("recipe_step_draft_id", "position");

-- CreateIndex
CREATE INDEX "recipe_images_recipe_id_position_idx" ON "recipe_images"("recipe_id", "position");

-- CreateIndex
CREATE INDEX "recipe_step_images_recipe_step_id_position_idx" ON "recipe_step_images"("recipe_step_id", "position");

-- AddForeignKey
ALTER TABLE "recipe_draft_images" ADD CONSTRAINT "recipe_draft_images_recipe_draft_id_fkey" FOREIGN KEY ("recipe_draft_id") REFERENCES "recipe_drafts"("recipe_draft_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_step_draft_images" ADD CONSTRAINT "recipe_step_draft_images_recipe_step_draft_id_fkey" FOREIGN KEY ("recipe_step_draft_id") REFERENCES "recipe_step_drafts"("recipe_step_draft_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_images" ADD CONSTRAINT "recipe_images_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("recipe_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_step_images" ADD CONSTRAINT "recipe_step_images_recipe_step_id_fkey" FOREIGN KEY ("recipe_step_id") REFERENCES "recipe_steps"("recipe_steps_id") ON DELETE CASCADE ON UPDATE CASCADE;
