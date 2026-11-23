import { Injectable, NotFoundException } from '@nestjs/common'
import { Role } from 'prisma/generated/enums'
import { rethrowPrismaKnownErrors } from 'src/common/prisma/prisma-errors'
import { PrismaService } from 'src/prisma/prisma.service'
import { buildRecipesWhere, getOrderBy } from './helpers/recipe/build-recipes-query.helper'
import { checkRecipeEditPermission } from './helpers/recipe/get-recipe.helper'
import { updateRecipeHelper } from './helpers/recipe/update-recipe.helper'
import { RecipesQueryInput } from './inputs/recipe/get-recipes-query.input'
import { UpdateRecipeInput } from './inputs/recipe/update-recipe.input'

@Injectable()
export class RecipesService {
	constructor(private readonly prisma: PrismaService) {}

	//pagination, filter(category, searchTerm:title, description, ingredient=>productName), sorting (default by date, recommended by likes, popularity by views, by cookingTime)
	//* ----------------------------- Get All Recipes ---------------------------- */
	async getAllRecipes(input: RecipesQueryInput) {
		const page = Math.max(1, input.page ?? 1)
		const limit = Math.min(50, Math.max(1, input.limit ?? 10)) // safety cap
		const skip = (page - 1) * limit

		return this.prisma.recipe.findMany({
			skip,
			take: limit,
			where: buildRecipesWhere(input),
			orderBy: getOrderBy(input.sort),
			include: {
				_count: { select: { likes: true } },
				tags: { select: { tagId: true, tagName: true } },
				user: { select: { firstName: true, email: true } }
			}
		})
	}

	//* --------------------------- Get Recipe By Slug --------------------------- */
	async getRecipeBySlug(slug: string) {
		const recipe = await this.prisma.recipe.findUnique({
			where: {
				slug
			},
			include: {
				ingredients: {
					include: {
						product: {
							select: {
								productName: true,
								iconUrl: true
							}
						}
					}
				},
				recipeSteps: { orderBy: { stepNumber: 'asc' } },
				tags: { select: { tagName: true } },
				nutritionFacts: true,
				user: {
					select: {
						firstName: true,
						avatarUrl: true
					}
				},
				_count: { select: { likes: true } }
			}
		})
		if (!recipe) {
			throw new NotFoundException(`Recipe with SLUG ${slug} not found`)
		}
		return recipe
	}

	//* ------------------------------ Update Recipe ----------------------------- */
	async updateRecipe(userId: string, userRole: Role, recipeId: string, input: UpdateRecipeInput) {
		try {
			return await this.prisma.$transaction(async tx => {
				await checkRecipeEditPermission(tx, recipeId, userId, userRole)

				return updateRecipeHelper(tx, recipeId, input)
			})
		} catch (e) {
			rethrowPrismaKnownErrors(e, {
				notFound: { type: 'recipe', id: recipeId }
			})
		}
	}
}
