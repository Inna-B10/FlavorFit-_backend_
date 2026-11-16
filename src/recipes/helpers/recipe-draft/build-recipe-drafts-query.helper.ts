import { Prisma } from 'prisma/generated/client'
import { RecipeDraftsQueryInput } from 'src/recipes/inputs/recipe/get-recipe-drafts-query.input'

export const buildRecipeDraftsWhere = (
	input: RecipeDraftsQueryInput
): Prisma.RecipeDraftWhereInput => {
	const and: Prisma.RecipeDraftWhereInput[] = []

	if (input.status) {
		and.push({ status: input.status })
	}

	if (input.searchTerm?.trim()) {
		const term = input.searchTerm.trim()

		and.push({
			OR: [
				{ title: { contains: term, mode: 'insensitive' } },
				{ description: { contains: term, mode: 'insensitive' } },
				{
					user: {
						OR: [
							{ firstName: { contains: term, mode: 'insensitive' } },
							{ email: { contains: term, mode: 'insensitive' } }
						]
					}
				}
			]
		})
	}

	return and.length ? { AND: and } : {}
}
