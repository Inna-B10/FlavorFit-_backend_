import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Role } from 'prisma/generated/enums'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { AdminRecipeDraftsService } from './admin-recipe-drafts.service'
import { CreateRecipeDraftInput } from './inputs/recipe/create-recipe.input'
import { RecipeDraftsQueryInput } from './inputs/recipe/get-recipe-drafts-query.input'
import { UpdateRecipeDraftInput } from './inputs/recipe/update-recipe-draft.input'

import { ResolveDraftIngredientInput } from './inputs/ingredient/resolve-draft-ingredient.input'
import { IngredientDraftModel } from './models/ingredient.model'
import { RecipeDraftModel } from './models/recipe-draft.model'
import { RecipeDraftsPaginationModel } from './models/recipe-drafts-pagination.model'
import { RecipeDraftsService } from './recipe-drafts.service'

@Resolver(() => RecipeDraftModel)
export class RecipeDraftsResolver {
	constructor(
		private readonly recipeDraftsService: RecipeDraftsService,
		private readonly adminRecipeDraftsService: AdminRecipeDraftsService
	) {}

	//* ----------------------------- Create Draft -----------------------------

	@Mutation(() => RecipeDraftModel)
	@Auth()
	createRecipeDraft(
		@CurrentUser('userId') userId: string,
		@Args('input') input: CreateRecipeDraftInput
	) {
		return this.recipeDraftsService.createRecipeDraft(userId, input)
	}

	//* ------------------------ Get All Drafts By UserId ------------------------ */
	@Query(() => [RecipeDraftModel])
	@Auth()
	getAllDraftsByUserId(@CurrentUser('userId') userId: string) {
		return this.recipeDraftsService.getAllDraftsByUserId(userId)
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */
	@Query(() => RecipeDraftModel)
	@Auth()
	getDraftById(
		@CurrentUser('userId') userId: string,
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string
	) {
		return this.recipeDraftsService.getDraftById(userId, recipeDraftId)
	}

	//* ---------------------------- Update Draft - user --------------------------- */
	@Mutation(() => RecipeDraftModel)
	@Auth()
	updateRecipeDraft(
		@CurrentUser('userId') userId: string,
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string,
		@Args('input') input: UpdateRecipeDraftInput
	) {
		return this.recipeDraftsService.updateRecipeDraft(userId, recipeDraftId, input)
	}

	/* ========================================================================== */
	/*                                    ADMIN                                   */
	/* ========================================================================== */

	//* ----------------------------- Get All Drafts ----------------------------- */
	@Query(() => RecipeDraftsPaginationModel, { name: 'getAllDrafts' })
	@Auth(Role.ADMIN)
	getAllRecipeDraftsAdmin(@Args('input') input: RecipeDraftsQueryInput) {
		return this.adminRecipeDraftsService.getAllRecipeDrafts(input)
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */
	@Query(() => RecipeDraftModel)
	@Auth(Role.ADMIN)
	getDraftByIdAdmin(@Args('recipeDraftId', { type: () => String }) draftId: string) {
		return this.adminRecipeDraftsService.getDraftByIdAdmin(draftId)
	}

	//* ------------------------ Resolve Draft Ingredient ------------------------ */
	@Mutation(() => IngredientDraftModel)
	@Auth(Role.ADMIN)
	resolveDraftIngredient(
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string,
		@Args('ingredientDraftId', { type: () => String }) ingredientDraftId: string,
		@Args('input') input: ResolveDraftIngredientInput
	) {
		return this.adminRecipeDraftsService.resolveDraftIngredient(
			recipeDraftId,
			ingredientDraftId,
			input
		)
	}
}
