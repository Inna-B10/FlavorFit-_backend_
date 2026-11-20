import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { Prisma, RecipeDraftStatus } from 'prisma/generated/client'

export async function assertPendingRecipeDraft(
	tx: Prisma.TransactionClient,
	recipeDraftId: string
): Promise<void> {
	const draft = await tx.recipeDraft.findUnique({
		where: { recipeDraftId },
		select: { status: true }
	})

	if (!draft) {
		throw new NotFoundException('Recipe draft not found')
	}

	if (draft.status !== RecipeDraftStatus.PENDING) {
		throw new ForbiddenException('Only PENDING recipe drafts can be modified')
	}
}
