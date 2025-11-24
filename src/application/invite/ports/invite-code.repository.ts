import { InviteCode } from '@/domain/invite-system';

export interface InviteCodeRepository {
    // Find operations
    findById(id: string): Promise<InviteCode | null>;
    findByCode(code: string): Promise<InviteCode | null>;
    findByCreatorId(creatorId: string): Promise<InviteCode[]>;
    findAll(options?: {
        status?: string;
        page?: number;
        limit?: number;
    }): Promise<{ inviteCodes: InviteCode[]; total: number }>;

    // Create operation
    create(inviteCode: InviteCode): Promise<InviteCode>;

    // Update operations
    update(id: string, inviteCode: Partial<InviteCode>): Promise<InviteCode>;
    markAsUsed(id: string): Promise<void>;
    revoke(id: string): Promise<void>;

    // Delete operation
    delete(id: string): Promise<void>;

    // Business-specific operations
    countUsage(id: string): Promise<number>;
    countByStatus(status: string): Promise<number>;
}
