import { Injectable, NotFoundException } from '@nestjs/common'
import { rethrowPrismaKnownErrors } from 'src/common/prisma/prisma-errors'
import { PrismaService } from 'src/prisma/prisma.service'
import { createRecipeHelper } from './helpers/recipe/create-recipe.helper'
import { generateUniqueRecipeSlug } from './helpers/recipe/generate-recipe-slug.helper'
import { CreateRecipeInput } from './inputs/recipe/create-recipe.input'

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
