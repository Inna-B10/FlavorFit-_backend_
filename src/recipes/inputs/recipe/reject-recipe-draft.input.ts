import { Field, InputType } from '@nestjs/graphql'
import { IsString, MaxLength, MinLength } from 'class-validator'
import { Trim } from 'src/common/class-transformer/string.decorators'
import { AdminUpdateRecipeDraftInput } from './admin-update-recipe-draft.input'

@InputType()
export class RejectRecipeDraftInput extends AdminUpdateRecipeDraftInput {
	@Field(() => String)
	@IsString()
	@Trim()
	@MinLength(1)
	@MaxLength(2000)
	reviewNote: string
}
