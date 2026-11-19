import { BadRequestException } from '@nestjs/common'
import slugify from '@sindresorhus/slugify'
import { Prisma } from 'prisma/generated/client'

export async function generateUniqueRecipeSlug(
	tx: Prisma.TransactionClient,
	title: string
): Promise<string> {
	const baseSlug = slugify(title, {
		separator: '-'
	})

	if (!baseSlug) {
		throw new BadRequestException('Cannot generate slug from recipe title')
	}

	let slug = baseSlug
	let counter = 2

	while (
		await tx.recipe.findUnique({
			where: { slug },
			select: { recipeId: true }
		})
	) {
		slug = `${baseSlug}-${counter++}`
	}

	return slug
}
