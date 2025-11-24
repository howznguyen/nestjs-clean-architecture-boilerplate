import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/persistence/prisma/prisma.service';
import { BusinessInterestRepository } from '@/application/user-management/ports/business-interest.repository';
import { BusinessInterest } from '@/domain/user-management';
import { BusinessInterestMapper } from '../mapper/business-interest.mapper';

@Injectable()
export class PrismaBusinessInterestRepository implements BusinessInterestRepository {
    constructor(private readonly prisma: PrismaService) {}

    async findById(id: string): Promise<BusinessInterest | null> {
        const prismaBusinessInterest = await this.prisma.businessInterest.findUnique({
            where: { id },
        });

        if (!prismaBusinessInterest) return null;

        return BusinessInterestMapper.toDomain(prismaBusinessInterest);
    }

    async findBySlug(slug: string): Promise<BusinessInterest | null> {
        const prismaBusinessInterest = await this.prisma.businessInterest.findUnique({
            where: { slug },
        });

        if (!prismaBusinessInterest) return null;

        return BusinessInterestMapper.toDomain(prismaBusinessInterest);
    }

    async findByIds(ids: string[]): Promise<BusinessInterest[]> {
        const prismaBusinessInterests = await this.prisma.businessInterest.findMany({
            where: {
                id: {
                    in: ids,
                },
            },
        });

        return prismaBusinessInterests.map((interest) => BusinessInterestMapper.toDomain(interest));
    }

    async findAll(): Promise<BusinessInterest[]> {
        const prismaBusinessInterests = await this.prisma.businessInterest.findMany({
            orderBy: { name: 'asc' },
        });

        return prismaBusinessInterests.map((interest) => BusinessInterestMapper.toDomain(interest));
    }

    async create(businessInterest: BusinessInterest): Promise<BusinessInterest> {
        const data = BusinessInterestMapper.toPrismaCreate(businessInterest);

        const prismaBusinessInterest = await this.prisma.businessInterest.create({
            data,
        });

        return BusinessInterestMapper.toDomain(prismaBusinessInterest);
    }

    async update(id: string, businessInterest: Partial<BusinessInterest>): Promise<BusinessInterest> {
        const data = BusinessInterestMapper.toPrismaUpdate(businessInterest);

        const prismaBusinessInterest = await this.prisma.businessInterest.update({
            where: { id },
            data,
        });

        return BusinessInterestMapper.toDomain(prismaBusinessInterest);
    }

    async delete(id: string): Promise<void> {
        await this.prisma.businessInterest.delete({
            where: { id },
        });
    }

    async linkUserInterests(userId: string, interestIds: string[]): Promise<void> {
        // Create many-to-many relationships
        await this.prisma.userBusinessInterest.createMany({
            data: interestIds.map((interestId) => ({
                userId,
                businessInterestId: interestId,
            })),
            skipDuplicates: true, // Skip if relationship already exists
        });
    }

    async unlinkUserInterests(userId: string, interestIds: string[]): Promise<void> {
        await this.prisma.userBusinessInterest.deleteMany({
            where: {
                userId,
                businessInterestId: {
                    in: interestIds,
                },
            },
        });
    }

    async getUserInterests(userId: string): Promise<BusinessInterest[]> {
        const userBusinessInterests = await this.prisma.userBusinessInterest.findMany({
            where: { userId },
            include: {
                businessInterest: true,
            },
        });

        return userBusinessInterests.map((ubi) => BusinessInterestMapper.toDomain(ubi.businessInterest));
    }
}
