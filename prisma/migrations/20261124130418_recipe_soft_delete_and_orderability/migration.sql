-- DropForeignKey
ALTER TABLE "shopping_list_item_sources" DROP CONSTRAINT "shopping_list_item_sources_recipe_id_fkey";

-- DropForeignKey
ALTER TABLE "shopping_list_recipes" DROP CONSTRAINT "shopping_list_recipes_recipe_id_fkey";

-- AlterTable
ALTER TABLE "recipes" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "is_orderable" BOOLEAN NOT NULL DEFAULT true;

-- AddForeignKey
ALTER TABLE "shopping_list_item_sources" ADD CONSTRAINT "shopping_list_item_sources_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("recipe_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shopping_list_recipes" ADD CONSTRAINT "shopping_list_recipes_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("recipe_id") ON DELETE RESTRICT ON UPDATE CASCADE;
