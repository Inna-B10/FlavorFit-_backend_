import { Prisma } from 'prisma/generated/client'
import { AdminUpdateRecipeDraftInput } from 'src/recipes/inputs/recipe/admin-update-recipe-draft.input'
import { hasNutrition } from '../recipe-nutrition.helper'
import { normalizeSteps } from '../recipe-steps.helper'
import { normalizeTags } from '../recipe-tags.helper'

export async function replaceRecipeDraftContent(
	tx: Prisma.TransactionClient,
	recipeDraftId: string,
	input: AdminUpdateRecipeDraftInput
) {
	// 1. Нормализуем шаги
	const stepsData = normalizeSteps(input.recipeSteps)

	// 2. Полностью заменяем шаги
	await tx.recipeStepDraft.deleteMany({
		where: { recipeDraftId }
	})

	await tx.recipeStepDraft.createMany({
		data: stepsData.map(step => ({
			...step,
			recipeDraftId
		}))
	})

	// 3. Полностью заменяем NutritionFacts
	await tx.nutritionFactDraft.deleteMany({
		where: { recipeDraftId }
	})

	if (hasNutrition(input.nutritionFacts)) {
		await tx.nutritionFactDraft.create({
			data: {
				...input.nutritionFacts,
				recipeDraftId
			}
		})
	}

	// 4. Обновляем основные поля
	return tx.recipeDraft.update({
		where: { recipeDraftId },
		data: {
			title: input.title,
			description: input.description,
			difficulty: input.difficulty,
			dishType: input.dishType,
			cookingTime: input.cookingTime ?? null,
			calories: input.calories ?? null,
			tags: normalizeTags(input.tags)
		}
	})
}
