import { Module } from '@nestjs/common';
import { GetAllUsersUseCase, GetUserByIdUseCase } from './use-cases';
import { PersistenceModule } from '@/infra/persistence/persistence.module';

@Module({
    imports: [PersistenceModule],
    providers: [
        GetAllUsersUseCase,
        GetUserByIdUseCase,
    ],
    exports: [
        GetAllUsersUseCase,
        GetUserByIdUseCase,
    ],
})
export class UserManagementModule {}