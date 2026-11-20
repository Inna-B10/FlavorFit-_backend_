import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { Role } from 'src/graphql/graphql.enums'
import { RecipeModel } from 'src/recipes/models/recipe.model'
import { CreateOrderInput } from './inputs/order.input'
import { OrderModel } from './models/order.model'
import { OrdersService } from './orders.service'

type OrderParent = {
	orderRecipes?: Array<{ recipe: RecipeModel }>
}

@Resolver(() => OrderModel)
export class OrdersResolver {
	constructor(private readonly ordersService: OrdersService) {}

	@ResolveField(() => [RecipeModel])
	recipes(@Parent() order: OrderParent): RecipeModel[] {
		return (order.orderRecipes ?? []).map(or => or.recipe)
	}

	//* ---------------------------- Get All My Orders --------------------------- */
	@Query(() => [OrderModel], { name: 'orders_getAllMyOrders' })
	@Auth()
	getAllMyOrders(
		@CurrentUser('userId') currentUserId: string,
		@CurrentUser('role') role: Role,
		@Args('userId', { nullable: true, type: () => String }) userId?: string
	) {
		const targetUserId = role === Role.ADMIN && userId ? userId : currentUserId
		return this.ordersService.getOrdersByUserId(targetUserId)
	}

	//* ----------------------------- Get Order By Id ---------------------------- */
	@Query(() => OrderModel, { name: 'orders_getOrderById' })
	@Auth()
	getOrderById(
		@CurrentUser('userId') currentUserId: string,
		@CurrentUser('role') role: Role,
		@Args('orderId', { type: () => String }) orderId: string,
		@Args('userId', { nullable: true, type: () => String }) userId?: string
	) {
		const targetUserId = role === Role.ADMIN && userId ? userId : currentUserId
		return this.ordersService.getOrderById(targetUserId, orderId)
	}

	//* ------------------------- Get Order By Reference ------------------------- */
	@Query(() => OrderModel, { name: 'orders_getOrderByReference' })
	@Auth()
	getOrderByReference(
		@CurrentUser('userId') currentUserId: string,
		@CurrentUser('role') role: Role,
		@Args('orderReference', { type: () => String }) orderReference: string,
		@Args('userId', { nullable: true, type: () => String }) userId?: string
	) {
		const targetUserId = role === Role.ADMIN && userId ? userId : currentUserId
		return this.ordersService.getOrderByReference(targetUserId, orderReference)
	}

	//* ------------------------------ Create Order ------------------------------ */
	@Mutation(() => OrderModel, { name: 'orders_createOrder' })
	@Auth()
	createOrder(@CurrentUser('userId') userId: string, @Args('input') input: CreateOrderInput) {
		return this.ordersService.createOrder(userId, input)
	}

	/* ========================================================================== */
	/*                                    ADMIN                                   */
	/* ========================================================================== */

	//* ----------------------------- Get All Orders ----------------------------- */
	@Query(() => [OrderModel], { name: 'ordersAdmin_getAllOrders' })
	@Auth(Role.ADMIN)
	getAllOrders() {
		return this.ordersService.getAllOrders()
	}

	//* ------------------------------ Delete Order ------------------------------ */
	@Mutation(() => Boolean, { name: 'ordersAdmin_deleteOrder' })
	@Auth(Role.ADMIN)
	async deleteOrder(@Args('orderId', { type: () => String }) orderId: string) {
		await this.ordersService.deleteOrderById(orderId)
		return true
	}
}
