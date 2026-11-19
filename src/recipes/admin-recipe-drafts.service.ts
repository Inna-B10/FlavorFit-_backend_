import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { RecipeDraftStatus } from 'prisma/generated/enums'
import { PrismaService } from 'src/prisma/prisma.service'
import { createProductInTransaction } from 'src/products/helpers/create-product-in-transaction.helper'
import { buildRecipeDraftsWhere } from './helpers/recipe-draft/build-recipe-drafts-query.helper'
import { resolveIngredientProductId } from './helpers/recipe-ingredient-products.helper'
import { ResolveDraftIngredientInput } from './inputs/ingredient/resolve-draft-ingredient.input'
import { RecipeDraftsQueryInput } from './inputs/recipe/get-recipe-drafts-query.input'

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
}
