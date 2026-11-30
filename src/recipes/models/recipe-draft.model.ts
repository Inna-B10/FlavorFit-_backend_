import { Field, HideField, Int, ObjectType } from '@nestjs/graphql'
import { Difficulty, DishType, RecipeDraftStatus } from 'src/graphql/graphql.enums'
import { UserModel } from 'src/users/models/user-profile.model'
import { RecipeDraftImageModel } from './images/recipe-image.model'
import { IngredientDraftModel } from './ingredient.model'
import { NutritionFactDraftModel } from './nutrition-facts.model'
import { RecipeStepDraftModel } from './recipe-step.model'

@ObjectType()
export class RecipeDraftModel {
	@Field()
	recipeDraftId!: string

	@Field()
	title!: string

	@Field()
	description!: string

	@Field(() => Int, { nullable: true })
	calories?: number

	@Field(() => Int, { nullable: true })
	cookingTime?: number

	@Field(() => Difficulty)
	difficulty!: Difficulty

	@Field(() => DishType)
	dishType!: DishType

	@Field(() => [String])
	tags!: string[]

	@Field(() => RecipeDraftStatus)
	status!: RecipeDraftStatus

	@Field({ nullable: true })
	reviewNote?: string

	@Field(() => Date, { nullable: true })
	reviewedAt?: Date

	@HideField()
	reviewedBy?: string

	@Field(() => UserModel, { nullable: true })
	reviewer?: UserModel

	@Field()
	userId!: string

	@Field(() => UserModel, { nullable: true })
	user?: UserModel

	@Field(() => String, { nullable: true })
	publishedRecipeId?: string

	@Field(() => [IngredientDraftModel])
	ingredients!: IngredientDraftModel[]

	@Field(() => [RecipeStepDraftModel])
	recipeSteps!: RecipeStepDraftModel[]

	@Field(() => NutritionFactDraftModel, { nullable: true })
	nutritionFacts?: NutritionFactDraftModel

	@Field(() => [RecipeDraftImageModel])
	images: RecipeDraftImageModel[]

	@Field()
	createdAt!: Date

	@Field()
	updatedAt!: Date
}

@ObjectType()
export class AdminRecipeDraftModel extends RecipeDraftModel {
	@Field(() => Date, { nullable: true })
	reviewNoteUpdatedAt?: Date

	@HideField()
	reviewNoteUpdatedBy?: string

	@Field(() => UserModel, { nullable: true })
	reviewNoteEditor?: UserModel
}
