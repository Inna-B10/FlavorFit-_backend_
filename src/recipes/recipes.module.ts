import { Module } from '@nestjs/common'
import { PrismaModule } from 'src/prisma/prisma.module'
import { AdminRecipeDraftsService } from './admin-recipe-drafts.service'
import { AdminRecipesService } from './admin-recipes.service'
import { ReactionsModule } from './reactions/reactions.module'
import { RecipeDraftsResolver } from './recipe-drafts.resolver'
import { RecipeDraftsService } from './recipe-drafts.service'
import { RecipesResolver } from './recipes.resolver'
import { RecipesService } from './recipes.service'

@Module({
	providers: [
		RecipesResolver,
		RecipesService,
		RecipeDraftsResolver,
		RecipeDraftsService,
		AdminRecipesService,
		AdminRecipeDraftsService
	],
	imports: [PrismaModule, ReactionsModule]
})
export class RecipesModule {}
