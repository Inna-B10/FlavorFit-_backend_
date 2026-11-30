import { Field, InputType } from '@nestjs/graphql'
import { IsString } from 'class-validator'
import { Trim } from 'src/common/class-transformer/string.decorators'

@InputType()
export class RecipeStepImageInput {
	@Field(() => String)
	@IsString()
	@Trim()
	imgUrl: string

	@Field(() => String)
	@IsString()
	@Trim()
	imgBlobPath: string
}
