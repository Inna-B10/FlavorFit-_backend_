import { InputType, OmitType } from '@nestjs/graphql'
import { UpdateRecipeDraftInput } from './update-recipe-draft.input'

@InputType()
export class AdminUpdateRecipeDraftInput extends OmitType(UpdateRecipeDraftInput, [
	'ingredients'
] as const) {}
