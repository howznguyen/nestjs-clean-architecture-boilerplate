import { User } from '@/domain/user-management';
import { PaginatedResult, StandardRequest } from '@/core/modules/standard-response';

export interface UserRepository {
    // Find operations
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findByUsername(username: string): Promise<User | null>;
    findAll(): Promise<User[]>;
    findManyWithPagination(params: StandardRequest): Promise<PaginatedResult<User>>;

    // Create operation
    create(user: User): Promise<User>;
    save(user: User): Promise<void>;

    // Update operations
    update(id: string, user: Partial<User>): Promise<User>;
    updateLastLogin(id: string): Promise<void>;

    // Delete operation
    delete(id: string): Promise<void>;

    // Business-specific operations
    countByRole(role: 'ADMIN' | 'USER'): Promise<number>;
}