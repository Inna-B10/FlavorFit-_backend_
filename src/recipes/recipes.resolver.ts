import { Args, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { Role } from 'src/graphql/graphql.enums'
import { AdminRecipesService } from './admin-recipes.service'
import { CreateRecipeInput } from './inputs/recipe/create-recipe.input'
import { RecipesQueryInput } from './inputs/recipe/get-recipes-query.input'
import { UpdateRecipeInput } from './inputs/recipe/update-recipe.input'
import { RecipeModel } from './models/recipe.model'
import { RecipesService } from './recipes.service'

@Resolver(() => RecipeModel)
export class RecipesResolver {
	constructor(
		private readonly recipesService: RecipesService,
		private readonly adminRecipesService: AdminRecipesService
	) {}

	@ResolveField(() => Int)
	likesCount(@Parent() recipe: { _count?: { likes?: number } }): number {
		// likes count is resolved from Prisma _count
		return recipe._count?.likes ?? 0
	}

	//* ----------------------------- Get All Recipes ---------------------------- */
	@Query(() => [RecipeModel], { name: 'recipes_getAllRecipes' })
	getAllRecipes(@Args('input') input: RecipesQueryInput) {
		return this.recipesService.getAllRecipes(input)
	}

	//* --------------------------- Get Recipe By Slug --------------------------- */
	@Query(() => RecipeModel, { name: 'recipes_getRecipeBySlug' })
	getRecipeBySlug(@Args('slug', { type: () => String }) slug: string) {
		return this.recipesService.getRecipeBySlug(slug)
	}

	//* ------------------------------ Update Recipe ----------------------------- */
	@Mutation(() => RecipeModel, { name: 'recipes_updateRecipe' })
	@Auth()
	updateRecipe(
		@CurrentUser('userId') userId: string,
		@CurrentUser('role') userRole: Role,
		@Args('recipeId', { type: () => String }) recipeId: string,
		@Args('input') input: UpdateRecipeInput
	) {
		return this.recipesService.updateRecipe(userId, userRole, recipeId, input)
	}

	/* ========================================================================== */
	/*                                    ADMIN                                   */
	/* ========================================================================== */

	//* ----------------------------- Get All Recipes ---------------------------- */
	@Query(() => [RecipeModel], { name: 'recipesAdmin_getAllRecipes' })
	@Auth(Role.ADMIN)
	getAllRecipesAdmin() {
		return this.adminRecipesService.getAllRecipes()
	}

	//* ---------------------------- Get Recipe By Id ---------------------------- */
	@Query(() => RecipeModel, { name: 'recipesAdmin_getRecipeById' })
	@Auth(Role.ADMIN)
	getRecipeById(@Args('recipeId', { type: () => String }) recipeId: string) {
		return this.adminRecipesService.getRecipeById(recipeId)
	}

	//* ------------------------------ Create Recipe ----------------------------- */
	@Mutation(() => RecipeModel, { name: 'recipesAdmin_createRecipe' })
	@Auth(Role.ADMIN)
	createRecipe(@CurrentUser('userId') userId: string, @Args('input') input: CreateRecipeInput) {
		return this.adminRecipesService.createRecipe(userId, input)
	}

	//* ------------------------------ Update Recipe ----------------------------- */
	@Mutation(() => RecipeModel, {
		name: 'recipesAdmin_updateRecipe'
	})
	@Auth(Role.ADMIN)
	updateRecipeAdmin(
		@CurrentUser('userId') userId: string,
		@CurrentUser('role') userRole: Role,
		@Args('recipeId', { type: () => String }) recipeId: string,
		@Args('input') input: UpdateRecipeInput
	) {
		return this.adminRecipesService.updateRecipe(userId, userRole, recipeId, input)
	}

	//* ------------------------------ Delete Recipe ----------------------------- */
	@Mutation(() => RecipeModel, { name: 'recipesAdmin_deleteRecipe' })
	@Auth(Role.ADMIN)
	deleteRecipe(@Args('recipeId', { type: () => String }) recipeId: string) {
		return this.adminRecipesService.deleteRecipe(recipeId)
	}
}
