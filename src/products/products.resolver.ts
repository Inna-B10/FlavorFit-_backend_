import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { Role } from 'src/graphql/graphql.enums'
import { CreateProductInput } from './inputs/product/create-product.input'
import { UpdateProductInput } from './inputs/product/update-product.input'
import { ProductModel } from './models/product.model'
import { ProductsService } from './products.service'

@Resolver()
export class ProductsResolver {
	constructor(private readonly productsService: ProductsService) {}

	//* ------------------------------ Create Product ------------------------------ */
	@Mutation(() => ProductModel, { name: 'products_createProduct' })
	@Auth(Role.ADMIN)
	createProduct(@Args('input') input: CreateProductInput, @CurrentUser('role') role: Role) {
		return this.productsService.createProduct(input, role)
	}

	//* ---------------------------- Get All Products ---------------------------- */
	@Query(() => [ProductModel], { name: 'products_getAllProducts' })
	@Auth(Role.ADMIN)
	getAllProducts() {
		return this.productsService.getAllProducts()
	}

	//* -------------------- Get All Products Without Variants ------------------- */
	@Query(() => [ProductModel], { name: 'products_getWithoutVariants' })
	@Auth(Role.ADMIN)
	getWithoutVariants() {
		return this.productsService.getWithoutVariants()
	}

	//* ---------------------------- Get Product By Id --------------------------- */
	@Query(() => ProductModel, { name: 'products_getProductById' })
	@Auth(Role.ADMIN)
	getProductById(@Args('productId', { type: () => String }) productId: string) {
		return this.productsService.getProductById(productId)
	}

	//* ------------------------------ Update Product ------------------------------ */
	@Mutation(() => ProductModel, { name: 'products_updateProduct' })
	@Auth(Role.ADMIN)
	updateProduct(
		@Args('productId', { type: () => String }) productId: string,
		@Args('input') input: UpdateProductInput
	) {
		return this.productsService.updateProduct(productId, input)
	}

	//* ------------------------------ Delete Product ------------------------------ */
	@Mutation(() => ProductModel, { name: 'products_deleteProduct' })
	@Auth(Role.ADMIN)
	deleteProduct(@Args('productId', { type: () => String }) productId: string) {
		return this.productsService.deleteProduct(productId)
	}
}
