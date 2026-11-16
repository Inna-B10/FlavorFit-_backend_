import { Field, Int, ObjectType } from '@nestjs/graphql'
import { RecipeDraftModel } from './recipe-draft.model'

@ObjectType()
export class RecipeDraftsPaginationModel {
	@Field(() => [RecipeDraftModel])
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
