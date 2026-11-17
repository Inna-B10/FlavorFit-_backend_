import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { buildRecipeDraftsWhere } from './helpers/recipe-draft/build-recipe-drafts-query.helper'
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
}
