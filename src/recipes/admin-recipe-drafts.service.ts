import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { RecipeDraftStatus } from 'prisma/generated/enums'
import { PrismaService } from 'src/prisma/prisma.service'
import { createProductInTransaction } from 'src/products/helpers/create-product-in-transaction.helper'
import { assertPendingRecipeDraft } from './helpers/recipe-draft/assert-pending-draft.helper'
import { buildRecipeDraftsWhere } from './helpers/recipe-draft/build-drafts-query.helper'
import { buildRecipeInputFromDraft } from './helpers/recipe-draft/build-recipe-input-from-draft.helper'
import { normalizeReviewNote } from './helpers/recipe-draft/review-note.helper'
import { replaceRecipeDraftContent } from './helpers/recipe-draft/update-draft.helper'
import { resolveIngredientProductId } from './helpers/recipe-ingredient-products.helper'
import { createRecipeHelper } from './helpers/recipe/create-recipe.helper'
import { generateUniqueRecipeSlug } from './helpers/recipe/generate-recipe-slug.helper'
import {
	adminRecipeDraftInclude,
	adminRecipeDraftWithReviewNoteEditorInclude,
	adminRecipeDraftWithUsersRelationsInclude
} from './helpers/recipe/recipe-draft-includes.helper'
import { ResolveDraftIngredientInput } from './inputs/ingredient/resolve-draft-ingredient.input'
import { AdminUpdateRecipeDraftInput } from './inputs/recipe/admin-update-recipe-draft.input'
import { RecipeDraftsQueryInput } from './inputs/recipe/get-recipe-drafts-query.input'
import { RejectRecipeDraftInput } from './inputs/recipe/reject-recipe-draft.input'

@Injectable()
export class AdminRecipeDraftsService {
	constructor(private readonly prisma: PrismaService) {}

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
			include: adminRecipeDraftWithUsersRelationsInclude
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
			await assertPendingRecipeDraft(tx, recipeDraftId)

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
			await assertPendingRecipeDraft(tx, recipeDraftId)

			// 2. Обновляем данные черновика
			await replaceRecipeDraftContent(tx, recipeDraftId, input)

			// 3. Возвращаем обновлённый черновик со всеми связями
			return tx.recipeDraft.findUniqueOrThrow({
				where: { recipeDraftId },
				include: adminRecipeDraftInclude
			})
		})
	}

	//* ---------------------------- Update ReviewNote --------------------------- */
	async updateReviewNote(recipeDraftId: string, reviewNote: string, userId: string) {
		return this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и право на редактирование
			await assertPendingRecipeDraft(tx, recipeDraftId)

			// 2. Сохраняем reviewNote
			const normalizedReviewNote = normalizeReviewNote(reviewNote)

			await tx.recipeDraft.update({
				where: { recipeDraftId },
				data: {
					reviewNote: normalizedReviewNote,
					reviewNoteUpdatedAt: new Date(),
					reviewNoteUpdatedBy: userId
				}
			})

			// 3. Возвращаем обновлённый черновик
			return tx.recipeDraft.findUniqueOrThrow({
				where: { recipeDraftId },
				include: adminRecipeDraftWithReviewNoteEditorInclude
			})
		})
	}
	//* ------------------------------ Reject Draft ------------------------------ */
	async rejectRecipeDraft(recipeDraftId: string, input: RejectRecipeDraftInput, userId: string) {
		return this.prisma.$transaction(async tx => {
			// 1. Проверяем существование черновика и право на редактирование
			await assertPendingRecipeDraft(tx, recipeDraftId)

			//2. Нормализуем и проверяем наличие reviewNote
			const normalizedReviewNote = normalizeReviewNote(input.reviewNote)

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
					reviewNoteUpdatedAt: new Date(),
					reviewNoteUpdatedBy: userId,
					reviewedBy: userId,
					reviewedAt: new Date(),
					status: RecipeDraftStatus.REJECTED
				}
			})

			// 5. Возвращаем обновлённый черновик
			return tx.recipeDraft.findUniqueOrThrow({
				where: { recipeDraftId },
				include: adminRecipeDraftWithUsersRelationsInclude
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
					ingredients: true,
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

			// 2. Генерируем slug
			const slug = await generateUniqueRecipeSlug(tx, draft.title)

			// 3. Собираем данные
			const recipeInput = buildRecipeInputFromDraft(draft)

			// 4. Создаем рецепт
			const publishedRecipe = await createRecipeHelper(tx, draft.userId, slug, recipeInput)

			// 5. Обновляем статус черновика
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
