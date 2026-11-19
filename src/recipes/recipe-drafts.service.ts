import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { createRecipeDraftHelper } from './helpers/recipe-draft/create-recipe-draft.helper'
import { getRejectedRecipeDraftForAuthor } from './helpers/recipe-draft/get-rejected-drafts-for-user.helper'
import { resolveIngredientProductId } from './helpers/recipe-ingredient-products.helper'
import { assertNoDuplicateProductIds } from './helpers/recipe-ingredient.helper'
import { hasNutrition } from './helpers/recipe-nutrition.helper'
import { normalizeSteps } from './helpers/recipe-steps.helper'
import { normalizeTags } from './helpers/recipe-tags.helper'
import { CreateRecipeDraftInput } from './inputs/recipe/create-recipe.input'
import { UpdateRecipeDraftInput } from './inputs/recipe/update-recipe-draft.input'

@Injectable()
export class RecipeDraftsService {
	constructor(private readonly prisma: PrismaService) {}

	//* ---------------------------- Create Recipe Draft ----------------------------

	async createRecipeDraft(userId: string, input: CreateRecipeDraftInput) {
		return this.prisma.$transaction(tx => createRecipeDraftHelper(tx, userId, input))
	}

	//* ------------------------ Get All Drafts By UserId ------------------------ */

	async getAllDraftsByUserId(userId: string) {
		return this.prisma.recipeDraft.findMany({
			where: { userId },
			orderBy: { updatedAt: 'desc' },
			include: {
				ingredients: {
					include: {
						product: true
					}
				},
				nutritionFacts: true,
				recipeSteps: {
					orderBy: {
						stepNumber: 'asc'
					}
				},
				user: true
			}
		})
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */

	async getDraftById(userId: string, recipeDraftId: string) {
		const draft = await this.prisma.recipeDraft.findFirst({
			where: { userId, recipeDraftId },
			include: {
				ingredients: {
					include: {
						product: true
					}
				},
				nutritionFacts: true,
				recipeSteps: {
					orderBy: {
						stepNumber: 'asc'
					}
				},
				user: true,
				reviewer: true
			}
		})

		if (!draft) {
			throw new NotFoundException('Recipe draft not found')
		}

		return draft
	}

	//* --------------------------- Update Draft - user -------------------------- */
	async updateRecipeDraft(userId: string, recipeDraftId: string, input: UpdateRecipeDraftInput) {
		return this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и право на редактирование
			await getRejectedRecipeDraftForAuthor(tx, recipeDraftId, userId)

			// 2. Проверяем дублирующиеся productId
			await assertNoDuplicateProductIds(tx, input.ingredients)

			// 3. Получаем originalProductName уже разрешённых ингредиентов
			const existingIngredients = await tx.ingredientDraft.findMany({
				where: {
					recipeDraftId,
					productId: { not: null }
				},
				select: {
					productId: true,
					originalProductName: true
				}
			})

			const originalNamesByProductId = new Map<string, string | null>()

			for (const ingredient of existingIngredients) {
				if (ingredient.productId) {
					originalNamesByProductId.set(ingredient.productId, ingredient.originalProductName)
				}
			}

			// 4. Подготавливаем новые ингредиенты
			const ingredientsData = await Promise.all(
				input.ingredients.map(async ing => ({
					productId: ing.productId ? await resolveIngredientProductId(tx, ing.productId) : null,
					rawProductName: ing.rawProductName ?? null,
					originalProductName: ing.productId
						? (originalNamesByProductId.get(ing.productId) ?? null)
						: null,
					quantity: ing.quantity ?? null,
					recipeUnit: ing.recipeUnit ?? null,
					ingredientNote: ing.ingredientNote ?? null
				}))
			)

			// 5. Нормализуем шаги (stepNumber: 1, 2, 3...)
			const stepsData = normalizeSteps(input.recipeSteps)

			// 6. Удаляем старые ингредиенты и создаём новые
			await tx.ingredientDraft.deleteMany({
				where: { recipeDraftId }
			})

			await tx.ingredientDraft.createMany({
				data: ingredientsData.map(ingredient => ({
					...ingredient,
					recipeDraftId
				}))
			})

			// 7. Полностью заменяем шаги
			await tx.recipeStepDraft.deleteMany({
				where: { recipeDraftId }
			})

			await tx.recipeStepDraft.createMany({
				data: stepsData.map(step => ({
					...step,
					recipeDraftId
				}))
			})

			// 8. Полностью заменяем NutritionFacts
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

			// 9. Обновляем основные поля и возвращаем черновик в PENDING
			await tx.recipeDraft.update({
				where: { recipeDraftId },
				data: {
					title: input.title,
					description: input.description,
					difficulty: input.difficulty,
					dishType: input.dishType,
					cookingTime: input.cookingTime ?? null,
					calories: input.calories ?? null,
					tags: normalizeTags(input.tags),
					status: 'PENDING',
					reviewNote: null,
					reviewedAt: null,
					reviewedBy: null,
					reviewNoteUpdatedAt: null,
					reviewNoteUpdatedBy: null
				}
			})

			// 10. Возвращаем обновлённый черновик со всеми связями
			return tx.recipeDraft.findUniqueOrThrow({
				where: { recipeDraftId },
				include: {
					user: true,
					ingredients: {
						include: { product: true }
					},
					recipeSteps: {
						orderBy: { stepNumber: 'asc' }
					},
					nutritionFacts: true
				}
			})
		})
	}
}
