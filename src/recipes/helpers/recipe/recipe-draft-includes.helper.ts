import { Prisma } from 'prisma/generated/client'

export const adminRecipeDraftInclude = {
	user: true,
	ingredients: {
		include: {
			product: true
		}
	},
	recipeSteps: {
		orderBy: {
			stepNumber: 'asc'
		}
	},
	nutritionFacts: true
} satisfies Prisma.RecipeDraftInclude

export const adminRecipeDraftWithReviewNoteEditorInclude = {
	...adminRecipeDraftInclude,
	reviewNoteEditor: true
} satisfies Prisma.RecipeDraftInclude

export const adminRecipeDraftWithUsersRelationsInclude = {
	...adminRecipeDraftInclude,
	user: true,
	reviewNoteEditor: true,
	reviewer: true
} satisfies Prisma.RecipeDraftInclude

export const approveRecipeDraftInclude = {
	ingredients: true,
	recipeSteps: {
		orderBy: {
			stepNumber: 'asc'
		}
	},
	nutritionFacts: true
} satisfies Prisma.RecipeDraftInclude
