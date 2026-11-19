import { ConflictException } from '@nestjs/common'
import { Prisma } from 'prisma/generated/client'

import { CreateProductInput } from '../inputs/product/create-product.input'
import { checkUniqueProduct } from './check-unique-product.helper'

export async function createProductInTransaction(
	tx: Prisma.TransactionClient,
	input: CreateProductInput
) {
	const { productVariants, productName, ...productData } = input
	const normalizedProductName = productName.toLocaleLowerCase()

	const existing = await checkUniqueProduct(tx, normalizedProductName, productData.recipeUnit)

	if (existing) {
		throw new ConflictException(
			`Product with name '${normalizedProductName}' and recipeUnit ${productData.recipeUnit} already exists`
		)
	}

	const hasVariants = !!productVariants?.length

	return tx.product.create({
		data: {
			productName: normalizedProductName,
			...productData,
			isActive: hasVariants,
			...(hasVariants && {
				productVariants: {
					create: productVariants.map(po => ({
						pricingAmount: po.pricingAmount,
						pricingUnit: po.pricingUnit,
						price: po.price,
						label: po.label.toLocaleLowerCase(),
						variantNote: po.variantNote?.toLocaleLowerCase()
					}))
				}
			})
		},
		include: {
			productVariants: true,
			family: true
		}
	})
}
