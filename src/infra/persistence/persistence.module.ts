import { Module } from '@nestjs/common';
import { USER_REPOSITORY_TOKEN } from '@/application/user-management/ports/user.repository.token';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaUserRepository } from './prisma/repositories/prisma-user.repository';
import { StandardResponseModule } from '@/core/modules/standard-response';

@Module({
    imports: [PrismaModule, StandardResponseModule],
    providers: [
        {
            provide: USER_REPOSITORY_TOKEN,
            useClass: PrismaUserRepository,
        },
    ],
    exports: [USER_REPOSITORY_TOKEN],
})
export class PersistenceModule {}