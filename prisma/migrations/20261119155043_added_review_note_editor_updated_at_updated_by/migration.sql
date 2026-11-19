-- AlterTable
ALTER TABLE "recipe_drafts" ADD COLUMN     "review_note_updated_at" TIMESTAMP(3),
ADD COLUMN     "review_note_updated_by" TEXT;

-- AddForeignKey
ALTER TABLE "recipe_drafts" ADD CONSTRAINT "recipe_drafts_review_note_updated_by_fkey" FOREIGN KEY ("review_note_updated_by") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
