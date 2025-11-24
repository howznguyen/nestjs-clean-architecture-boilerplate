import { BusinessInterest } from '@/domain/user-management';

export interface BusinessInterestRepository {
    // Find operations
    findById(id: string): Promise<BusinessInterest | null>;
    findBySlug(slug: string): Promise<BusinessInterest | null>;
    findByIds(ids: string[]): Promise<BusinessInterest[]>;
    findAll(): Promise<BusinessInterest[]>;

    // Create operation
    create(businessInterest: BusinessInterest): Promise<BusinessInterest>;

    // Update operations
    update(id: string, businessInterest: Partial<BusinessInterest>): Promise<BusinessInterest>;

    // Delete operation
    delete(id: string): Promise<void>;

    // User-interest relationship operations
    linkUserInterests(userId: string, interestIds: string[]): Promise<void>;
    unlinkUserInterests(userId: string, interestIds: string[]): Promise<void>;
    getUserInterests(userId: string): Promise<BusinessInterest[]>;
}
