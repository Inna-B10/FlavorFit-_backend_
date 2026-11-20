import { BadRequestException } from '@nestjs/common'
import { Prisma } from 'prisma/generated/client'
import { CreateIngredientInput } from 'src/recipes/inputs/ingredient/create-ingredient.input'

export function prepareDraftIngredientsForPublishing(
	ingredients: Prisma.IngredientDraftGetPayload<object>[]
): CreateIngredientInput[] {
	return ingredients.map((ingredient, index) => {
		const { productId, quantity, recipeUnit } = ingredient

		if (!productId || quantity === null || recipeUnit === null) {
			throw new BadRequestException(
				`Ingredient ${index + 1} has not been resolved. Missing required value.`
			)
		}

		return {
			productId,
			quantity,
			recipeUnit,
			ingredientNote: ingredient.ingredientNote ?? undefined
		}
	})
}
