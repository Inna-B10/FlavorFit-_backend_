import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { RecipeDraftStatus } from 'prisma/generated/enums'
import { PrismaService } from 'src/prisma/prisma.service'
import { createProductInTransaction } from 'src/products/helpers/create-product-in-transaction.helper'
import { MAX_REVIEW_NOTE_LENGTH } from './constants/recipe-draft.constants'
import { buildRecipeDraftsWhere } from './helpers/recipe-draft/build-recipe-drafts-query.helper'
import { prepareDraftIngredientsForPublishing } from './helpers/recipe-draft/prepare-draft-ingredients-for-publishing.helper'
import { replaceRecipeDraftContent } from './helpers/recipe-draft/update-recipe-draft.helper'
import { resolveIngredientProductId } from './helpers/recipe-ingredient-products.helper'
import { normalizeSteps } from './helpers/recipe-steps.helper'
import { createRecipeHelper } from './helpers/recipe/create-recipe.helper'
import { generateUniqueRecipeSlug } from './helpers/recipe/generate-recipe-slug.helper'
import { ResolveDraftIngredientInput } from './inputs/ingredient/resolve-draft-ingredient.input'
import { AdminUpdateRecipeDraftInput } from './inputs/recipe/admin-update-recipe-draft.input'
import { CreateRecipeInput } from './inputs/recipe/create-recipe.input'
import { RecipeDraftsQueryInput } from './inputs/recipe/get-recipe-drafts-query.input'
import { RejectRecipeDraftInput } from './inputs/recipe/reject-recipe-draft.input'

@Injectable()
export class AdminRecipeDraftsService {
	constructor(private readonly prisma: PrismaService) {}

	private normalizeReviewNote(reviewNote: string): string {
		const normalized = reviewNote.trim()

		if (!normalized) {
			throw new BadRequestException('Review note is required')
		}

		if (normalized.length > MAX_REVIEW_NOTE_LENGTH) {
			throw new BadRequestException(
				`Review note must not exceed ${MAX_REVIEW_NOTE_LENGTH} characters`
			)
		}

		return normalized
	}

	//* ----------------------------- Get All Drafts ----------------------------- */
	async getAllRecipeDrafts(input: RecipeDraftsQueryInput) {
		const page = Math.max(1, input.page ?? 1)
		const limit = Math.min(50, Math.max(1, input.limit ?? 10))
		const skip = (page - 1) * limit

		const where = buildRecipeDraftsWhere(input)

		const [items, total] = await this.prisma.$transaction([
			this.prisma.recipeDraft.findMany({
				skip,
				take: limit,
				where,
				orderBy: {
					createdAt: 'asc'
				},
				include: {
					user: {
						select: {
							userId: true,
							firstName: true,
							email: true
						}
					}
					// _count: {
					// 	select: {
					// 		ingredients: true,
					// 		recipeSteps: true
					// 	}
					// }
				}
			}),
			this.prisma.recipeDraft.count({ where })
		])

		return {
			items,
			total,
			page,
			limit,
			totalPages: Math.ceil(total / limit)
		}
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */
	async getDraftByIdAdmin(draftId: string) {
		const draft = await this.prisma.recipeDraft.findUnique({
			where: { recipeDraftId: draftId },
			include: {
				ingredients: {
					include: {
						product: true
					}
				},
				recipeSteps: {
					orderBy: {
						stepNumber: 'asc'
					}
				},
				nutritionFacts: true,
				user: true,
				reviewer: true
			}
		})

		if (!draft) {
			throw new NotFoundException(`Recipe draft with ID ${draftId} not found`)
		}

		return draft
	}

	//* ------------------------ Resolve Draft Ingredient ------------------------ */
	async resolveDraftIngredient(
		recipeDraftId: string,
		ingredientDraftId: string,
		input: ResolveDraftIngredientInput
	) {
		return this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и его статус
			const draft = await tx.recipeDraft.findUnique({
				where: { recipeDraftId },
				select: {
					recipeDraftId: true,
					status: true
				}
			})

			if (!draft) {
				throw new NotFoundException('Recipe draft not found')
			}

			if (draft.status !== RecipeDraftStatus.PENDING) {
				throw new BadRequestException('Ingredients can only be resolved for pending recipe drafts')
			}

			// 2. Проверяем принадлежность ингредиента черновику
			const ingredient = await tx.ingredientDraft.findFirst({
				where: {
					ingredientDraftId,
					recipeDraftId
				}
			})

			if (!ingredient) {
				throw new NotFoundException('Draft ingredient not found')
			}

			// 3. Проверяем, что ингредиент ещё не разрешён
			if (ingredient.productId || !ingredient.rawProductName) {
				throw new BadRequestException('This ingredient has already been resolved')
			}

			// 4. Получаем или создаём Product
			let productId: string

			if (input.productId) {
				productId = await resolveIngredientProductId(tx, input.productId)
			} else if (input.newProduct) {
				const product = await createProductInTransaction(tx, input.newProduct)
				productId = product.productId
			} else {
				throw new BadRequestException('Either productId or newProduct must be provided')
			}

			// 5. Проверяем, что продукт ещё не используется в этом черновике
			const duplicate = await tx.ingredientDraft.findFirst({
				where: {
					recipeDraftId,
					productId,
					ingredientDraftId: { not: ingredientDraftId }
				},
				select: {
					ingredientDraftId: true
				}
			})

			if (duplicate) {
				throw new BadRequestException('This product is already used in the recipe draft')
			}

			// 6. Разрешаем ингредиент
			return tx.ingredientDraft.update({
				where: { ingredientDraftId },
				data: {
					productId,
					rawProductName: null,
					originalProductName: ingredient.rawProductName,
					quantity: input.quantity,
					recipeUnit: input.recipeUnit,
					ingredientNote: input.ingredientNote ?? ingredient.ingredientNote
				},
				include: {
					product: true
				}
			})
		})
	}

	//* ------------------------------ Update Draft ------------------------------ */
	async updateRecipeDraftAdmin(recipeDraftId: string, input: AdminUpdateRecipeDraftInput) {
		return this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и право на редактирование
			const draft = await tx.recipeDraft.findUnique({
				where: { recipeDraftId },
				select: { recipeDraftId: true, status: true }
			})

			if (!draft) {
				throw new NotFoundException('Recipe draft not found')
			}

			if (draft.status !== RecipeDraftStatus.PENDING) {
				throw new ForbiddenException('Only PENDING recipe drafts can be edited')
			}

			await replaceRecipeDraftContent(tx, recipeDraftId, input)

			// 6. Возвращаем обновлённый черновик со всеми связями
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

	//* ---------------------------- Update ReviewNote --------------------------- */
	async updateReviewNote(recipeDraftId: string, reviewNote: string, userId: string) {
		return this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и право на редактирование
			const draft = await tx.recipeDraft.findUnique({
				where: { recipeDraftId },
				select: { recipeDraftId: true, status: true }
			})

			if (!draft) {
				throw new NotFoundException('Recipe draft not found')
			}

			if (draft.status !== RecipeDraftStatus.PENDING) {
				throw new ForbiddenException('Only PENDING recipe drafts can be edited')
			}

			// 2. Сохраняем reviewNote
			const normalizedReviewNote = reviewNote.trim()

			if (normalizedReviewNote.length > MAX_REVIEW_NOTE_LENGTH) {
				throw new BadRequestException(
					`Review note must not exceed ${MAX_REVIEW_NOTE_LENGTH} characters`
				)
			}

			await tx.recipeDraft.update({
				where: { recipeDraftId },
				data: {
					reviewNote: normalizedReviewNote || null,
					reviewNoteUpdatedAt: new Date(),
					reviewNoteUpdatedBy: userId
				}
			})

			// 3. Возвращаем обновлённый черновик
			return tx.recipeDraft.findUniqueOrThrow({
				where: { recipeDraftId },
				include: {
					user: true,
					reviewNoteEditor: true,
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
	//* ------------------------------ Reject Draft ------------------------------ */
	async rejectRecipeDraft(recipeDraftId: string, input: RejectRecipeDraftInput, userId: string) {
		return this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и право на редактирование
			const draft = await tx.recipeDraft.findUnique({
				where: { recipeDraftId },
				select: { recipeDraftId: true, status: true }
			})

			if (!draft) {
				throw new NotFoundException('Recipe draft not found')
			}

			if (draft.status !== RecipeDraftStatus.PENDING) {
				throw new ForbiddenException('Only PENDING recipe drafts can be rejected')
			}

			//2. Нормализуем и проверяем наличие reviewNote
			const normalizedReviewNote = this.normalizeReviewNote(input.reviewNote)

			if (!normalizedReviewNote) {
				throw new BadRequestException('Review note is required')
			}

			// 3. Сохраняем изменения рецепта
			await replaceRecipeDraftContent(tx, recipeDraftId, input)

			// 4. Фиксируем решение модератора
			await tx.recipeDraft.update({
				where: { recipeDraftId },
				data: {
					reviewNote: normalizedReviewNote,
					reviewedBy: userId,
					reviewedAt: new Date(),
					status: RecipeDraftStatus.REJECTED
				}
			})

			// 5. Возвращаем обновлённый черновик
			return tx.recipeDraft.findUniqueOrThrow({
				where: { recipeDraftId },
				include: {
					user: true,
					reviewNoteEditor: true,
					reviewer: true,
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

	//* ------------------------------ Approve Draft ----------------------------- */
	async approveRecipeDraft(recipeDraftId: string, reviewerId: string) {
		return await this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и право на редактирование
			const draft = await tx.recipeDraft.findUnique({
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

			if (!draft) {
				throw new NotFoundException('Recipe draft not found')
			}

			if (draft.status !== RecipeDraftStatus.PENDING) {
				throw new ForbiddenException('Only PENDING recipe drafts can be approved')
			}

			// 2. Подготовим ингредиенты
			const ingredients = prepareDraftIngredientsForPublishing(draft.ingredients)

			// 3. Генерируем slug
			const slug = await generateUniqueRecipeSlug(tx, draft.title)

			// 4. Собираем данные
			const recipeInput: CreateRecipeInput = {
				title: draft.title,
				description: draft.description,
				difficulty: draft.difficulty,
				dishType: draft.dishType,
				cookingTime: draft.cookingTime ?? undefined,
				calories: draft.calories ?? undefined,
				tags: draft.tags,

				ingredients,

				recipeSteps: normalizeSteps(
					draft.recipeSteps.map(({ title, content }) => ({
						title: title ?? undefined,
						content
					}))
				),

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
			// 5. Создаем рецепт
			const publishedRecipe = await createRecipeHelper(tx, draft.userId, slug, recipeInput)

			// 6. Обновляем статус черновика
			await tx.recipeDraft.update({
				where: { recipeDraftId },
				data: {
					publishedRecipeId: publishedRecipe.recipeId,
					status: RecipeDraftStatus.APPROVED,
					reviewedAt: new Date(),
					reviewedBy: reviewerId,
					// Очищаем замечания модерации
					reviewNote: null,
					reviewNoteUpdatedAt: null,
					reviewNoteUpdatedBy: null
				}
			})
			return publishedRecipe
		})
	}
}
