import { Field, Int, ObjectType } from '@nestjs/graphql'
import { AdminRecipeDraftModel, RecipeDraftModel } from './recipe-draft.model'

@ObjectType()
export class RecipeDraftsPaginationModel {
	@Field(() => [AdminRecipeDraftModel])
	items!: RecipeDraftModel[]

	@Field(() => Int)
	total!: number

	@Field(() => Int)
	page!: number

	@Field(() => Int)
	limit!: number

	@Field(() => Int)
	totalPages!: number
}
