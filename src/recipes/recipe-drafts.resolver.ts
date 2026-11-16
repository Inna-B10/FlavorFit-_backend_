import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Role } from 'prisma/generated/enums'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { AdminRecipesService } from './admin-recipes.service'
import { CreateRecipeDraftInput } from './inputs/recipe/create-recipe.input'
import { RecipeDraftsQueryInput } from './inputs/recipe/get-recipe-drafts-query.input'
import { UpdateRecipeDraftInput } from './inputs/recipe/update-recipe-draft.input'
import { RecipeDraftModel } from './models/recipe-draft.model'
import { RecipeDraftsPaginationModel } from './models/recipe-drafts-pagination.model'
import { RecipesService } from './recipes.service'

@Resolver(() => RecipeDraftModel)
export class RecipeDraftsResolver {
	constructor(
		private readonly recipesService: RecipesService,
		private readonly adminRecipesService: AdminRecipesService
	) {}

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

	/* ========================================================================== */
	/*                                    ADMIN                                   */
	/* ========================================================================== */

	//* ----------------------------- Get All Drafts ----------------------------- */
	@Query(() => RecipeDraftsPaginationModel, { name: 'getAllDrafts' })
	@Auth(Role.ADMIN)
	getAllRecipeDraftsAdmin(@Args('input') input: RecipeDraftsQueryInput) {
		return this.adminRecipesService.getAllRecipeDrafts(input)
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */
	@Query(() => RecipeDraftModel)
	@Auth(Role.ADMIN)
	getDraftByIdAdmin(@Args('recipeDraftId', { type: () => String }) draftId: string) {
		return this.adminRecipesService.getDraftByIdAdmin(draftId)
	}
}
