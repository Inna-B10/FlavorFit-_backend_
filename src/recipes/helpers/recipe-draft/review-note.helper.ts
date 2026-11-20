import { BadRequestException } from '@nestjs/common'

export const MAX_REVIEW_NOTE_LENGTH = 2000

export function normalizeReviewNote(value: string): string | null {
	const normalized = value.trim()

	if (normalized.length > MAX_REVIEW_NOTE_LENGTH) {
		throw new BadRequestException(
			`Review note must not exceed ${MAX_REVIEW_NOTE_LENGTH} characters`
		)
	}

	return normalized || null
}
