import { EmailVerification } from '@/domain/auth';

export interface EmailVerificationRepository {
    // Find operations
    findById(id: string): Promise<EmailVerification | null>;
    findByEmail(email: string): Promise<EmailVerification | null>;
    findByEmailAndCode(email: string, code: string): Promise<EmailVerification | null>;
    findLatestByEmail(email: string): Promise<EmailVerification | null>;

    // Create operation
    create(emailVerification: EmailVerification): Promise<EmailVerification>;

    // Update operations
    markAsVerified(id: string): Promise<void>;

    // Delete operation
    delete(id: string): Promise<void>;
    deleteByEmail(email: string): Promise<void>;

    // Business-specific operations
    countPendingByEmail(email: string): Promise<number>;
    cleanupExpired(): Promise<number>;
}
