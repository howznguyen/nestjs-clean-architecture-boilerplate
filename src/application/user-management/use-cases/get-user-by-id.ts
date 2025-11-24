import { Injectable, Inject } from '@nestjs/common';
import { User } from '@/domain/user-management';
import { UserRepository } from '../ports/user.repository';
import { USER_REPOSITORY_TOKEN } from '../ports/user.repository.token';

@Injectable()
export class GetUserByIdUseCase {
    constructor(
        @Inject(USER_REPOSITORY_TOKEN)
        private readonly userRepository: UserRepository,
    ) {}

    async execute(id: string): Promise<User | null> {
        return await this.userRepository.findById(id);
    }
}