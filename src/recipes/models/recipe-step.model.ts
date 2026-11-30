import { Field, HideField, Int, ObjectType } from '@nestjs/graphql'
import { RecipeStepImageModel } from './images/recipe-step-image.model'

@ObjectType({ isAbstract: true })
export class RecipeStepBaseModel {
	@Field(() => Int)
	stepNumber!: number

	@Field({ nullable: true })
	title?: string

	@Field()
	content: string

	@Field(() => RecipeStepImageModel, { nullable: true })
	images?: RecipeStepImageModel
}

@ObjectType()
export class RecipeStepModel extends RecipeStepBaseModel {
	@Field()
	recipeStepId: string

	@Field()
	recipeId: string
}

@ObjectType()
export class RecipeStepDraftModel extends RecipeStepBaseModel {
	@Field()
	recipeStepDraftId!: string

	@HideField()
	recipeDraftId!: string
}
