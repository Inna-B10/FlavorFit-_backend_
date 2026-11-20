import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Role } from 'prisma/generated/client'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { CurrentUser } from 'src/auth/decorators/current-user.decorator'
import { FullProfileUpdateInput, UserUpdateInput } from 'src/users/inputs/user-profile.input'
import { UpdateAvatarInput } from './inputs/update-avatar.input'
import { FullProfileModel, UserModel } from './models/user-profile.model'
import { UsersService } from './users.service'

@Resolver()
export class UsersResolver {
	constructor(private readonly usersService: UsersService) {}

	//* --------------------------------- Get Me --------------------------------- */
	@Query(() => UserModel, { name: 'users_getMe' })
	@Auth()
	getMe(@CurrentUser('userId') userId: string) {
		return this.usersService.getUserById(userId)
	}

	//* ---------------------------- Get Full Profile ---------------------------- */
	@Query(() => FullProfileModel, { name: 'users_getFullProfile' })
	@Auth()
	getFullProfile(@CurrentUser('userId') userId: string) {
		return this.usersService.getFullProfile(userId)
	}

	//* -------------------------------- Update Me ------------------------------- */
	@Mutation(() => UserModel, { name: 'users_updateMe' })
	@Auth()
	updateMe(@CurrentUser('userId') userId: string, @Args('data') input: UserUpdateInput) {
		return this.usersService.updateUser(userId, input)
	}

	//* ------------------------------ Update Avatar ----------------------------- */
	@Mutation(() => UserModel, { name: 'users_updateAvatar' })
	@Auth()
	updateAvatar(@CurrentUser('userId') userId: string, @Args('data') input: UpdateAvatarInput) {
		return this.usersService.updateAvatar(userId, input)
	}

	//* ------------------------------ Delete Avatar ----------------------------- */
	@Mutation(() => Boolean, { name: 'users_deleteAvatar' })
	@Auth()
	deleteAvatar(@CurrentUser('userId') userId: string) {
		return this.usersService.deleteAvatar(userId)
	}

	//* --------------------------- Update Full Profile -------------------------- */
	@Mutation(() => FullProfileModel, { name: 'users_updateFullProfile' })
	@Auth()
	updateFullProfile(
		@CurrentUser('userId') userId: string,
		@Args('data') input: FullProfileUpdateInput
	) {
		return this.usersService.updateFullProfile(userId, input)
	}

	/* ========================================================================== */
	/*                                    ADMIN                                   */
	/* ========================================================================== */

	//* ----------------------------- Get User By Id ----------------------------- */
	@Query(() => UserModel, { name: 'usersAdmin_getUserById' })
	@Auth(Role.ADMIN)
	getUserById(@Args('userId', { type: () => String }) userId: string) {
		return this.usersService.getUserById(userId)
	}

	//* ------------------------------ Get All Users ----------------------------- */
	@Query(() => [UserModel], { name: 'usersAdmin_getAllUsers' })
	@Auth(Role.ADMIN)
	async getAllUsers() {
		return this.usersService.getAllUsers()
	}

	//* ---------------------------- Get User By Email --------------------------- */
	@Query(() => UserModel, { name: 'usersAdmin_getUserByEmail' })
	@Auth(Role.ADMIN)
	getUserByEmail(@Args('email', { type: () => String }) email: string) {
		return this.usersService.getUserByEmail(email)
	}

	//* ------------------------------- Delete User ------------------------------ */
	@Mutation(() => Boolean, { name: 'usersAdmin_deleteUser' })
	@Auth(Role.ADMIN)
	async deleteUser(@Args('userId', { type: () => String }) userId: string) {
		return this.usersService.deleteUser(userId)
	}
}
