import { Field, InputType, Int } from '@nestjs/graphql'
import { Type } from 'class-transformer'
import {
	ArrayMaxSize,
	ArrayMinSize,
	IsArray,
	IsEnum,
	IsInt,
	IsOptional,
	IsString,
	Matches,
	MaxLength,
	Min,
	MinLength,
	ValidateNested
} from 'class-validator'

import { Trim } from 'src/common/class-transformer/string.decorators'
import { Difficulty, DishType } from 'src/graphql/graphql.enums'
import { RecipeImageInput } from '../images/recipe-image.input'
import { CreateIngredientDraftInput } from '../ingredient/create-ingredient.input'
import { NutritionFactsInput } from '../nutrition-facts.input'
import { CreateRecipeStepInput } from '../step/create-step.input'

@InputType()
export class UpdateRecipeDraftInput {
	@Field(() => String)
	@IsString()
	@Trim()
	@MinLength(1)
	@MaxLength(200)
	title: string

	@Field(() => String)
	@IsString()
	@Trim()
	@MinLength(1)
	@MaxLength(500)
	description: string

	@Field(() => Difficulty)
	@IsEnum(Difficulty)
	difficulty: Difficulty

	@Field(() => DishType)
	@IsEnum(DishType)
	dishType: DishType

	@Field(() => Int, { nullable: true })
	@IsOptional()
	@IsInt()
	@Min(1)
	cookingTime?: number

	@Field(() => Int, { nullable: true })
	@IsOptional()
	@IsInt()
	@Min(0)
	calories?: number

	@Field(() => [String])
	@IsArray()
	@IsString({ each: true })
	@MinLength(2, { each: true })
	@MaxLength(24, { each: true })
	@Matches(/^[\p{L}\p{N}][\p{L}\p{N}\s-]*$/u, {
		each: true,
		message: 'Each tag must contain only letters/numbers/spaces/hyphens'
	})
	@ArrayMaxSize(20)
	tags: string[]

	@Field(() => NutritionFactsInput, { nullable: true })
	@IsOptional()
	@ValidateNested()
	@Type(() => NutritionFactsInput)
	nutritionFacts?: NutritionFactsInput

	// Ingredients changes
	@Field(() => [CreateIngredientDraftInput])
	@IsArray()
	@ArrayMinSize(1)
	@ArrayMaxSize(100)
	@ValidateNested({ each: true })
	@Type(() => CreateIngredientDraftInput)
	ingredients: CreateIngredientDraftInput[]

	// Steps changes
	@Field(() => [CreateRecipeStepInput])
	@IsArray()
	@ArrayMinSize(1)
	@ArrayMaxSize(100)
	@ValidateNested({ each: true })
	@Type(() => CreateRecipeStepInput)
	recipeSteps: CreateRecipeStepInput[]

	@Field(() => [RecipeImageInput], { nullable: true })
	@IsOptional()
	@IsArray()
	@ArrayMinSize(1)
	@ArrayMaxSize(3)
	@ValidateNested({ each: true })
	@Type(() => RecipeImageInput)
	images?: RecipeImageInput[]
}
