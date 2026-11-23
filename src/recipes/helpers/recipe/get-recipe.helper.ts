import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { Prisma, Role } from 'prisma/generated/client'

//* ------------------------- Check Recipe Ownership ------------------------- */
export async function checkRecipeEditPermission(
	tx: Prisma.TransactionClient,
	recipeId: string,
	userId: string,
	userRole: Role
): Promise<void> {
	const recipe = await tx.recipe.findUnique({
		where: { recipeId },
		select: { userId: true }
	})

	if (!recipe) {
		throw new NotFoundException(`Recipe with ID '${recipeId}' not found`)
	}

	if (recipe.userId !== userId && userRole !== Role.ADMIN) {
		throw new ForbiddenException('You are not allowed to edit this recipe')
	}
}

//* ------------------------------ Get Recipe Full ----------------------------- */
export async function getRecipeFull(tx: Prisma.TransactionClient, recipeId: string) {
	const recipe = await tx.recipe.findUnique({
		where: { recipeId },
		include: {
			ingredients: { include: { product: true } },
			recipeSteps: {
				orderBy: {
					stepNumber: 'asc'
				}
			},
			tags: true,
			nutritionFacts: true
		}
	})

	if (!recipe) throw new NotFoundException(`Recipe with ID '${recipeId}' not found`)

	return recipe
}
