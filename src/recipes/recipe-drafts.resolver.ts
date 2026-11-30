import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { Role } from 'src/graphql/graphql.enums'
import { AdminRecipeDraftsService } from './admin-recipe-drafts.service'
import { CreateRecipeDraftInput } from './inputs/recipe/create-recipe.input'
import { RecipeDraftsQueryInput } from './inputs/recipe/get-recipe-drafts-query.input'
import { UpdateRecipeDraftInput } from './inputs/recipe/update-recipe-draft.input'

import { ResolveDraftIngredientInput } from './inputs/ingredient/resolve-draft-ingredient.input'
import { AdminUpdateRecipeDraftInput } from './inputs/recipe/admin-update-recipe-draft.input'
import { RejectRecipeDraftInput } from './inputs/recipe/reject-recipe-draft.input'
import { IngredientDraftModel } from './models/ingredient.model'
import { AdminRecipeDraftModel, RecipeDraftModel } from './models/recipe-draft.model'
import { RecipeDraftsPaginationModel } from './models/recipe-drafts-pagination.model'
import { RecipeModel } from './models/recipe.model'
import { RecipeDraftsService } from './recipe-drafts.service'

@Resolver(() => RecipeDraftModel)
export class RecipeDraftsResolver {
	constructor(
		private readonly recipeDraftsService: RecipeDraftsService,
		private readonly adminRecipeDraftsService: AdminRecipeDraftsService
	) {}

	//* ------------------------------ Create Draft ------------------------------ */
	@Mutation(() => RecipeDraftModel, { name: 'recipeDrafts_createDraft' })
	@Auth()
	createRecipeDraft(
		@CurrentUser('userId') userId: string,
		@Args('input') input: CreateRecipeDraftInput
	) {
		return this.recipeDraftsService.createRecipeDraft(userId, input)
	}

	//* ---------------------------- Get All My Drafts --------------------------- */
	@Query(() => [RecipeDraftModel], { name: 'recipeDrafts_getAllMyDrafts' })
	@Auth()
	getAllMyDrafts(@CurrentUser('userId') userId: string) {
		return this.recipeDraftsService.getAllDraftsByUserId(userId)
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */
	@Query(() => RecipeDraftModel, { name: 'recipeDrafts_getDraftById' })
	@Auth()
	getDraftById(
		@CurrentUser('userId') userId: string,
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string
	) {
		return this.recipeDraftsService.getDraftById(userId, recipeDraftId)
	}

	//* ---------------------------- Update Draft - user --------------------------- */
	@Mutation(() => RecipeDraftModel, { name: 'recipeDrafts_updateDraft' })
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
	@Query(() => RecipeDraftsPaginationModel, { name: 'recipeDraftsAdmin_getAllDrafts' })
	@Auth(Role.ADMIN)
	getAllRecipeDraftsAdmin(@Args('input') input: RecipeDraftsQueryInput) {
		return this.adminRecipeDraftsService.getAllRecipeDrafts(input)
	}

	//* ----------------------------- Get Draft By Id ---------------------------- */
	@Query(() => AdminRecipeDraftModel, { name: 'recipeDraftsAdmin_getDraftById' })
	@Auth(Role.ADMIN)
	getDraftByIdAdmin(@Args('recipeDraftId', { type: () => String }) draftId: string) {
		return this.adminRecipeDraftsService.getDraftByIdAdmin(draftId)
	}

	//* ------------------------------ Update Draft ------------------------------ */
	@Mutation(() => AdminRecipeDraftModel, { name: 'recipeDraftsAdmin_updateDraft' })
	@Auth(Role.ADMIN)
	updateRecipeDraftAdmin(
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string,
		@Args('input') input: AdminUpdateRecipeDraftInput
	) {
		return this.adminRecipeDraftsService.updateRecipeDraftAdmin(recipeDraftId, input)
	}

	//* ------------------------ Resolve Draft Ingredient ------------------------ */
	@Mutation(() => IngredientDraftModel, { name: 'recipeDraftsAdmin_resolveDraftIngredient' })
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

	//* ---------------------------- Update ReviewNote --------------------------- */
	@Mutation(() => AdminRecipeDraftModel, { name: 'recipeDraftsAdmin_updateReviewNote' })
	@Auth(Role.ADMIN)
	updateReviewNote(
		@CurrentUser('userId') userId: string,
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string,
		@Args('reviewNote', { type: () => String }) reviewNote: string
	) {
		return this.adminRecipeDraftsService.updateReviewNote(recipeDraftId, reviewNote, userId)
	}

	//* ------------------------------ Reject Draft ------------------------------ */
	@Mutation(() => AdminRecipeDraftModel, { name: 'recipeDraftsAdmin_rejectDraft' })
	@Auth(Role.ADMIN)
	rejectRecipeDraft(
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string,
		@Args('input') input: RejectRecipeDraftInput,
		@CurrentUser('userId') userId: string
	) {
		return this.adminRecipeDraftsService.rejectRecipeDraft(recipeDraftId, input, userId)
	}

	//* ------------------------------ Approve Draft ----------------------------- */
	@Mutation(() => RecipeModel, { name: 'recipeDraftsAdmin_approveDraft' })
	@Auth(Role.ADMIN)
	approveRecipeDraft(
		@Args('recipeDraftId', { type: () => String }) recipeDraftId: string,
		@CurrentUser('userId') reviewerId: string
	) {
		return this.adminRecipeDraftsService.approveRecipeDraft(recipeDraftId, reviewerId)
	}
}
