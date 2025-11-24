import { Injectable, Inject } from '@nestjs/common';
import { User } from '@/domain/user-management';
import { UserRepository } from '../ports/user.repository';
import { USER_REPOSITORY_TOKEN } from '../ports/user.repository.token';
import { PaginatedResult, StandardRequest } from '@/core/modules/standard-response';

@Injectable()
export class GetAllUsersUseCase {
    constructor(
        @Inject(USER_REPOSITORY_TOKEN)
        private readonly userRepository: UserRepository,
    ) {}

    async execute(params: StandardRequest): Promise<PaginatedResult<User>> {
        return await this.userRepository.findManyWithPagination(params);
    }
}