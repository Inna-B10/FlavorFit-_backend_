import { Field, InputType } from '@nestjs/graphql'
import { Type } from 'class-transformer'
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator'
import { IsCuid, Trim } from 'src/common/class-transformer/string.decorators'
import { RecipeStepImageInput } from '../images/recipe-step-image.input'

@InputType()
export class UpdateRecipeStepInput {
	@Field(() => String)
	@Trim()
	@IsCuid()
	recipeStepId: string

	@Field(() => String, { nullable: true })
	@IsOptional()
	@IsString()
	@Trim()
	@MinLength(1, { message: 'Title is too short' })
	@MaxLength(200, { message: 'Title is too long' })
	title?: string

	@Field(() => String, { nullable: true })
	@IsOptional()
	@IsString()
	@Trim()
	@MinLength(1, { message: 'Content is too short' })
	@MaxLength(2000, { message: 'Content is too long' })
	content?: string

	@Field(() => RecipeStepImageInput, { nullable: true })
	@IsOptional()
	@Type(() => RecipeStepImageInput)
	images?: RecipeStepImageInput
}
