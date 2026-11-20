import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Role } from 'src/graphql/graphql.enums'
import { CreateProductVariantInput } from '../inputs/product-variant/create-product-variants.input'
import { UpdateProductVariantInput } from '../inputs/product-variant/update-product-variants.input'
import { ProductVariantModel } from '../models/product-variant.model'
import { ProductVariantsService } from './product-variants.service'

@Resolver(() => ProductVariantModel)
export class ProductVariantsResolver {
	constructor(private readonly productVariantsService: ProductVariantsService) {}

	//* ---------------------- Get All Variants For Product ---------------------- */
	@Query(() => [ProductVariantModel], { name: 'productVariants_getAllVariantsForProduct' })
	@Auth(Role.ADMIN)
	getAllProductVariantsByProductId(@Args('productId', { type: () => String }) productId: string) {
		return this.productVariantsService.getAllProductVariantsByProductId(productId)
	}

	//* ---------------------------- Get Variant By Id --------------------------- */
	@Query(() => ProductVariantModel, { name: 'productVariants_getVariantById' })
	@Auth(Role.ADMIN)
	getVariantById(@Args('variantId', { type: () => String }) variantId: string) {
		return this.productVariantsService.getVariantById(variantId)
	}

	//* ------------------------------ Create Variant ------------------------------ */
	@Mutation(() => ProductVariantModel, { name: 'productVariants_createVariant' })
	@Auth(Role.ADMIN)
	async createProductVariant(
		@Args('productId', { type: () => String }) productId: string,
		@Args('input') input: CreateProductVariantInput
	) {
		return this.productVariantsService.createProductVariant(productId, input)
	}

	//* ------------------------------ Update Variant ------------------------------ */
	@Mutation(() => ProductVariantModel, { name: 'productVariants_updateVariant' })
	@Auth(Role.ADMIN)
	async updateProductVariant(
		@Args('productVariantId', { type: () => String }) productVariantId: string,
		@Args('input') input: UpdateProductVariantInput
	) {
		return this.productVariantsService.updateProductVariant(productVariantId, input)
	}

	//* ------------------------------ Delete Variant ------------------------------ */
	@Mutation(() => ProductVariantModel, { name: 'productVariants_deleteVariant' })
	@Auth(Role.ADMIN)
	async deleteProductVariant(
		@Args('productVariantId', { type: () => String }) productVariantId: string
	) {
		return this.productVariantsService.deleteProductVariant(productVariantId)
	}
}
