import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { CreateRecipeDraftInput } from './inputs/recipe/create-recipe.input'
import { UpdateRecipeDraftInput } from './inputs/recipe/update-recipe-draft.input'
import { RecipeDraftModel } from './models/recipe-draft.model'
import { RecipesService } from './recipes.service'

@Resolver(() => RecipeDraftModel)
export class RecipeDraftsResolver {
	constructor(private readonly recipesService: RecipesService) {}

	//* ----------------------------- Create Draft -----------------------------

	@Mutation(() => RecipeDraftModel)
	@Auth()
	createRecipeDraft(
		@CurrentUser('userId') userId: string,
		@Args('input') input: CreateRecipeDraftInput
	) {
		return this.recipesService.createRecipeDraft(userId, input)
	}

	//* ------------------------ Get All Drafts By UserId ------------------------ */
	@Query(() => [RecipeDraftModel])
	@Auth()
	getAllDraftsByUserId(@CurrentUser('userId') userId: string) {
		return this.recipesService.getAllDraftsByUserId(userId)
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */
	@Query(() => RecipeDraftModel)
	@Auth()
	getDraftById(
		@CurrentUser('userId') userId: string,
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string
	) {
		return this.recipesService.getDraftById(userId, recipeDraftId)
	}

	//* ---------------------------- Update Draft User --------------------------- */
	@Mutation(() => RecipeDraftModel)
	@Auth()
	updateRecipeDraft(
		@CurrentUser('userId') userId: string,
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string,
		@Args('input') input: UpdateRecipeDraftInput
	) {
		return this.recipesService.updateRecipeDraft(userId, recipeDraftId, input)
	}
}
