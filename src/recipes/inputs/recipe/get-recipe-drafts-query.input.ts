import { Field, InputType, Int } from '@nestjs/graphql'
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator'
import { Trim } from 'src/common/class-transformer/string.decorators'
import { RecipeDraftStatus } from 'src/graphql/graphql.enums'

@InputType()
export class RecipeDraftsQueryInput {
	@Field(() => Int, { defaultValue: 1 })
	@IsInt()
	@Min(1)
	page: number

	@Field(() => Int, { defaultValue: 10 })
	@IsInt()
	@Min(1)
	limit: number

	@Field(() => RecipeDraftStatus, { nullable: true })
	@IsOptional()
	@IsEnum(RecipeDraftStatus)
	status?: RecipeDraftStatus

	@Field(() => String, { nullable: true })
	@IsOptional()
	@IsString()
	@Trim()
	@MaxLength(100)
	searchTerm?: string
}
