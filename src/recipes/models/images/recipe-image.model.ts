import { Field, Int, ObjectType } from '@nestjs/graphql'

@ObjectType({ isAbstract: true })
export class RecipeImageBaseModel {
	@Field(() => String)
	imgUrl: string

	@Field(() => Int)
	imgPosition: number

	@Field(() => Date)
	createdAt: Date

	@Field(() => Date)
	updatedAt: Date
}

@ObjectType()
export class RecipeImageModel extends RecipeImageBaseModel {
	@Field()
	recipeImageId: string
}

@ObjectType()
export class RecipeDraftImageModel extends RecipeImageBaseModel {
	@Field()
	recipeDraftImageId: string
}
