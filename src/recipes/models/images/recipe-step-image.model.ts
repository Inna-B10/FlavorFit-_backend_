import { Field, ObjectType } from '@nestjs/graphql'

@ObjectType({ isAbstract: true })
export class RecipeStepImageBaseModel {
	@Field(() => String)
	imgUrl: string

	@Field(() => Date)
	createdAt: Date

	@Field(() => Date)
	updatedAt: Date
}

@ObjectType()
export class RecipeStepImageModel extends RecipeStepImageBaseModel {
	@Field()
	recipeStepImageId: string
}

@ObjectType()
export class RecipeStepDraftImageModel extends RecipeStepImageBaseModel {
	@Field()
	recipeStepDraftImageId: string
}
