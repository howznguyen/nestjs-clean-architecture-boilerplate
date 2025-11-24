import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/persistence/prisma/prisma.service';
import { InviteCodeRepository } from '@/application/invite/ports/invite-code.repository';
import { InviteCode } from '@/domain/invite-system';
import { InviteCodeMapper } from '../mapper/invite-code.mapper';

@Injectable()
export class PrismaInviteCodeRepository implements InviteCodeRepository {
    constructor(private readonly prisma: PrismaService) {}

    async findById(id: string): Promise<InviteCode | null> {
        const prismaInviteCode = await this.prisma.inviteCode.findUnique({
            where: { id },
        });

        if (!prismaInviteCode) return null;

        return InviteCodeMapper.toDomain(prismaInviteCode);
    }

    async findByCode(code: string): Promise<InviteCode | null> {
        const prismaInviteCode = await this.prisma.inviteCode.findUnique({
            where: { code },
        });

        if (!prismaInviteCode) return null;

        return InviteCodeMapper.toDomain(prismaInviteCode);
    }

    async findByCreatorId(creatorId: string): Promise<InviteCode[]> {
        const prismaInviteCodes = await this.prisma.inviteCode.findMany({
            where: { createdById: creatorId },
            orderBy: { createdAt: 'desc' },
        });

        return prismaInviteCodes.map((code) => InviteCodeMapper.toDomain(code));
    }

    async findAll(options?: {
        status?: string;
        page?: number;
        limit?: number;
    }): Promise<{ inviteCodes: InviteCode[]; total: number }> {
        const { status, page = 1, limit = 10 } = options || {};

        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};
        if (status) {
            where.status = status;
        }

        // Execute queries in parallel
        const [prismaInviteCodes, total] = await Promise.all([
            this.prisma.inviteCode.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.inviteCode.count({ where }),
        ]);

        const inviteCodes = prismaInviteCodes.map((code) => InviteCodeMapper.toDomain(code));

        return {
            inviteCodes,
            total,
        };
    }

    async create(inviteCode: InviteCode): Promise<InviteCode> {
        const data = InviteCodeMapper.toPrismaCreate(inviteCode);

        const prismaInviteCode = await this.prisma.inviteCode.create({
            data,
        });

        return InviteCodeMapper.toDomain(prismaInviteCode);
    }

    async update(id: string, inviteCode: Partial<InviteCode>): Promise<InviteCode> {
        const data = InviteCodeMapper.toPrismaUpdate(inviteCode);

        const prismaInviteCode = await this.prisma.inviteCode.update({
            where: { id },
            data,
        });

        return InviteCodeMapper.toDomain(prismaInviteCode);
    }

    async markAsUsed(id: string): Promise<void> {
        await this.prisma.inviteCode.update({
            where: { id },
            data: {
                currentUses: { increment: 1 },
                status: 'USED',
            },
        });
    }

    async revoke(id: string): Promise<void> {
        await this.prisma.inviteCode.update({
            where: { id },
            data: {
                status: 'REVOKED',
            },
        });
    }

    async delete(id: string): Promise<void> {
        await this.prisma.inviteCode.delete({
            where: { id },
        });
    }

    async countUsage(id: string): Promise<number> {
        const inviteCode = await this.prisma.inviteCode.findUnique({
            where: { id },
            select: { currentUses: true },
        });

        return inviteCode?.currentUses || 0;
    }

    async countByStatus(status: string): Promise<number> {
        return this.prisma.inviteCode.count({
            where: { status },
        });
    }
}
