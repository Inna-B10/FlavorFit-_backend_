import { Prisma } from 'prisma/generated/client'

import { CreateRecipeInput } from 'src/recipes/inputs/recipe/create-recipe.input'
import { approveRecipeDraftInclude } from '../recipe/recipe-draft-includes.helper'
import { prepareDraftIngredientsForPublishing } from './prepare-draft-ingredients-for-publishing.helper'

type DraftForPublishing = Prisma.RecipeDraftGetPayload<{
	include: typeof approveRecipeDraftInclude
}>

export function buildRecipeInputFromDraft(draft: DraftForPublishing): CreateRecipeInput {
	return {
		title: draft.title,
		description: draft.description,
		difficulty: draft.difficulty,
		dishType: draft.dishType,
		cookingTime: draft.cookingTime ?? undefined,
		calories: draft.calories ?? undefined,
		tags: draft.tags,
		ingredients: prepareDraftIngredientsForPublishing(draft.ingredients),
		recipeSteps: draft.recipeSteps.map(({ title, content }) => ({
			title: title ?? undefined,
			content
		})),
		nutritionFacts: draft.nutritionFacts
			? {
					protein: draft.nutritionFacts.protein ?? undefined,
					fats: draft.nutritionFacts.fats ?? undefined,
					carbohydrates: draft.nutritionFacts.carbohydrates ?? undefined,
					fiber: draft.nutritionFacts.fiber ?? undefined,
					sugar: draft.nutritionFacts.sugar ?? undefined
				}
			: undefined
	}
}
