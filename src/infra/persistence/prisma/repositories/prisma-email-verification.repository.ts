import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/persistence/prisma/prisma.service';
import { EmailVerificationRepository } from '@/application/auth/ports/email-verification.repository';
import { EmailVerification } from '@/domain/auth';
import { EmailVerificationMapper } from '../mapper/email-verification.mapper';

@Injectable()
export class PrismaEmailVerificationRepository implements EmailVerificationRepository {
    constructor(private readonly prisma: PrismaService) {}

    async findById(id: string): Promise<EmailVerification | null> {
        const prismaEmailVerification = await this.prisma.emailVerification.findUnique({
            where: { id },
        });

        if (!prismaEmailVerification) return null;

        return EmailVerificationMapper.toDomain(prismaEmailVerification);
    }

    async findByEmail(email: string): Promise<EmailVerification | null> {
        const prismaEmailVerification = await this.prisma.emailVerification.findFirst({
            where: { email },
            orderBy: { createdAt: 'desc' },
        });

        if (!prismaEmailVerification) return null;

        return EmailVerificationMapper.toDomain(prismaEmailVerification);
    }

    async findByEmailAndCode(email: string, code: string): Promise<EmailVerification | null> {
        const prismaEmailVerification = await this.prisma.emailVerification.findFirst({
            where: {
                email,
                code,
            },
        });

        if (!prismaEmailVerification) return null;

        return EmailVerificationMapper.toDomain(prismaEmailVerification);
    }

    async findLatestByEmail(email: string): Promise<EmailVerification | null> {
        const prismaEmailVerification = await this.prisma.emailVerification.findFirst({
            where: { email },
            orderBy: { createdAt: 'desc' },
        });

        if (!prismaEmailVerification) return null;

        return EmailVerificationMapper.toDomain(prismaEmailVerification);
    }

    async create(emailVerification: EmailVerification): Promise<EmailVerification> {
        const data = EmailVerificationMapper.toPrismaCreate(emailVerification);

        const prismaEmailVerification = await this.prisma.emailVerification.create({
            data,
        });

        return EmailVerificationMapper.toDomain(prismaEmailVerification);
    }

    async markAsVerified(id: string): Promise<void> {
        await this.prisma.emailVerification.update({
            where: { id },
            data: {
                verified: true,
            },
        });
    }

    async delete(id: string): Promise<void> {
        await this.prisma.emailVerification.delete({
            where: { id },
        });
    }

    async deleteByEmail(email: string): Promise<void> {
        await this.prisma.emailVerification.deleteMany({
            where: { email },
        });
    }

    async countPendingByEmail(email: string): Promise<number> {
        return this.prisma.emailVerification.count({
            where: {
                email,
                verified: false,
            },
        });
    }

    async cleanupExpired(): Promise<number> {
        const result = await this.prisma.emailVerification.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
                verified: false,
            },
        });

        return result.count;
    }
}
