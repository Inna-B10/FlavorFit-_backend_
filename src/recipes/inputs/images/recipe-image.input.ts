import { Field, InputType, Int } from '@nestjs/graphql'
import { IsInt, IsString, Min } from 'class-validator'
import { Trim } from 'src/common/class-transformer/string.decorators'

@InputType()
export class RecipeImageInput {
	@Field(() => String)
	@IsString()
	@Trim()
	imgUrl: string

	@Field(() => String)
	@IsString()
	@Trim()
	imgBlobPath: string

	@Field(() => Int)
	@IsInt()
	@Min(0)
	imgPosition: number
}
