import { Injectable, NotFoundException } from '@nestjs/common'
import { Role } from 'prisma/generated/enums'
import { rethrowPrismaKnownErrors } from 'src/common/prisma/prisma-errors'
import { PrismaService } from 'src/prisma/prisma.service'
import { createRecipeHelper } from './helpers/recipe/create-recipe.helper'
import { generateUniqueRecipeSlug } from './helpers/recipe/generate-recipe-slug.helper'
import { checkRecipeEditPermission } from './helpers/recipe/get-recipe.helper'
import { updateRecipeHelper } from './helpers/recipe/update-recipe.helper'
import { CreateRecipeInput } from './inputs/recipe/create-recipe.input'
import { UpdateRecipeInput } from './inputs/recipe/update-recipe.input'

@Injectable()
export class AdminRecipesService {
	constructor(private readonly prisma: PrismaService) {}

	//* ----------------------------- Get All Recipes ---------------------------- */
	async getAllRecipes() {
		return this.prisma.recipe.findMany()
		// ({
		// 	include: {
		// 		ingredients: {
		// 			include: {
		// 				product: true
		// 			}
		// 		},
		// 	recipeSteps: {
		// 	orderBy: {
		// 		stepNumber: 'asc'
		// 	}
		// },
		// 		tags: true,
		// 		nutritionFacts: true
		// 	}
		// })
	}

	//* ---------------------------- Get Recipe By Id ---------------------------- */
	async getRecipeById(recipeId: string) {
		const recipe = await this.prisma.recipe.findUnique({
			where: {
				recipeId
			},
			include: {
				ingredients: {
					include: {
						product: {
							include: {
								productVariants: true
							}
						}
					}
				},
				recipeSteps: {
					orderBy: {
						stepNumber: 'asc'
					}
				},
				tags: true,
				nutritionFacts: true,
				user: true,
				_count: { select: { likes: true } },
				comments: true
			}
		})
		if (!recipe) {
			throw new NotFoundException(`Recipe with ID ${recipeId} not found`)
		}
		return recipe
	}

	//* ------------------------------ Create Recipe ----------------------------- */
	async createRecipe(userId: string, { ingredients, title, ...recipeData }: CreateRecipeInput) {
		return this.prisma.$transaction(async tx => {
			const slug = await generateUniqueRecipeSlug(tx, title)

			return createRecipeHelper(tx, userId, slug, {
				ingredients,
				title,
				...recipeData
			})
		})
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

	//* ------------------------------ Delete Recipe ----------------------------- */
	async deleteRecipe(recipeId: string) {
		try {
			return await this.prisma.recipe.delete({
				where: {
					recipeId
				}
			})
		} catch (e) {
			rethrowPrismaKnownErrors(e, { notFound: { type: 'recipe', id: recipeId } })
		}
	}
}
