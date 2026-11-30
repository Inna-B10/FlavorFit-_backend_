import { Field, InputType } from '@nestjs/graphql'
import { Type } from 'class-transformer'
import { IsDefined, IsEnum, IsOptional, IsString, ValidateNested } from 'class-validator'
import Decimal from 'decimal.js'
import { Amount, ToDecimal } from 'src/common/class-transformer/decimal/decimal.decorators'
import { OneOf } from 'src/common/class-transformer/one-of.decorator'
import { IsCuid } from 'src/common/class-transformer/string.decorators'
import { RecipeUnit } from 'src/graphql/graphql.enums'
import { CreateProductInput } from 'src/products/inputs/product/create-product.input'

@InputType()
export class ResolveDraftIngredientInput {
	@OneOf(['productId', 'newProduct'])
	private readonly productSourceValidation = true

	@Field(() => String, { nullable: true })
	@IsOptional()
	@IsCuid()
	productId?: string

	@Field(() => CreateProductInput, { nullable: true })
	@IsOptional()
	@ValidateNested()
	@Type(() => CreateProductInput)
	newProduct?: CreateProductInput

	@Field(() => Decimal)
	@IsDefined()
	@Type(() => String)
	@ToDecimal()
	@Amount()
	quantity: Decimal

	@Field(() => RecipeUnit)
	@IsDefined()
	@IsEnum(RecipeUnit)
	recipeUnit: RecipeUnit

	@Field(() => String, { nullable: true })
	@IsOptional()
	@IsString()
	ingredientNote?: string
}
