import { Prisma } from 'prisma/generated/client'
import { UpdateRecipeInput } from 'src/recipes/inputs/recipe/update-recipe.input'
import { applyIngredientChanges } from '../recipe-ingredient.helper'
import { upsertNutritionFacts } from '../recipe-nutrition.helper'
import { applyStepChanges } from '../recipe-steps.helper'
import { syncRecipeTags } from '../recipe-tags.helper'
import { getRecipeFull } from './get-recipe.helper'

//* ---------------------------- Build Recipe Patch ---------------------------- */
export function buildRecipePatch(
	input: UpdateRecipeInput,
	shouldBumpIngredientsVersion?: boolean
): Prisma.RecipeUpdateInput {
	const data: Prisma.RecipeUpdateInput = {}

	if (input.title !== undefined) data.title = input.title?.toLocaleLowerCase()
	if (input.description !== undefined) data.description = input.description
	if (input.difficulty !== undefined) data.difficulty = input.difficulty
	if (input.dishType !== undefined) data.dishType = input.dishType
	if (input.calories !== undefined) data.calories = input.calories
	if (input.cookingTime !== undefined) data.cookingTime = input.cookingTime
	if (shouldBumpIngredientsVersion) data.ingredientsVersion = { increment: 1 }
	return data
}

//* ----------------------------- Patch Recipe Core ---------------------------- */
export async function patchRecipeCore(
	tx: Prisma.TransactionClient,
	recipeId: string,
	input: UpdateRecipeInput,
	shouldBumpIngredientsVersion: boolean = false
): Promise<void> {
	const patch = buildRecipePatch(input, shouldBumpIngredientsVersion)
	if (!Object.keys(patch).length) return

	await tx.recipe.update({
		where: { recipeId },
		data: patch
	})
}

//* -------------------------- Update Recipe Helper -------------------------- */
export async function updateRecipeHelper(
	tx: Prisma.TransactionClient,
	recipeId: string,
	input: UpdateRecipeInput
) {
	const shouldBumpIngredientsVersion =
		input.addIngredients !== undefined ||
		input.updateIngredients !== undefined ||
		input.deleteIngredientIds !== undefined

	await patchRecipeCore(tx, recipeId, input, shouldBumpIngredientsVersion)

	await syncRecipeTags(tx, recipeId, input.tags)
	await upsertNutritionFacts(tx, recipeId, input.nutritionFacts)

	if (shouldBumpIngredientsVersion) {
		await applyIngredientChanges(tx, recipeId, input)
	}

	await applyStepChanges(tx, recipeId, input)

	return getRecipeFull(tx, recipeId)
}
