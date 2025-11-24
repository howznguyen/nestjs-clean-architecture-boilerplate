import { Injectable } from '@nestjs/common';
import { UserRepository } from '@/application/user-management/ports/user.repository';
import { User } from '@/domain/user-management';
import { PrismaService } from '../prisma.service';
import { PaginatedResult, StandardRequest, PrismaQueryService } from '@/core/modules/standard-response';
import { UserMapper } from '../mapper/user.mapper';

@Injectable()
export class PrismaUserRepository implements UserRepository {
    constructor(
        private readonly prisma: PrismaService,
        private readonly prismaQueryService: PrismaQueryService,
    ) {}

    async findById(id: string): Promise<User | null> {
        const prismaUser = await this.prisma.user.findUnique({
            where: { id },
            include: {
                businessInterests: {
                    select: { businessInterestId: true },
                },
            },
        });

        if (!prismaUser) return null;

        return UserMapper.toDomain(prismaUser);
    }

    async findByEmail(email: string): Promise<User | null> {
        const prismaUser = await this.prisma.user.findUnique({
            where: { email },
            include: {
                businessInterests: {
                    select: { businessInterestId: true },
                },
            },
        });

        if (!prismaUser) return null;

        return UserMapper.toDomain(prismaUser);
    }

    async findByUsername(username: string): Promise<User | null> {
        const prismaUser = await this.prisma.user.findUnique({
            where: { username },
            include: {
                businessInterests: {
                    select: { businessInterestId: true },
                },
            },
        });

        if (!prismaUser) return null;

        return UserMapper.toDomain(prismaUser);
    }

    async findAll(): Promise<User[]> {
        const prismaUsers = await this.prisma.user.findMany({
            include: {
                businessInterests: {
                    select: { businessInterestId: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return prismaUsers.map((prismaUser) => UserMapper.toDomain(prismaUser));
    }

    async findManyWithPagination(params: StandardRequest): Promise<PaginatedResult<User>> {
        return this.prismaQueryService.executeQuery(
            this.prisma,
            'user',
            params,
            {
                include: {
                    businessInterests: {
                        select: { businessInterestId: true },
                    },
                },
            },
            UserMapper,
        );
    }

    async create(user: User): Promise<User> {
        const data = UserMapper.toPrismaCreate(user);

        const prismaUser = await this.prisma.user.create({
            data,
            include: {
                businessInterests: {
                    select: { businessInterestId: true },
                },
            },
        });

        return UserMapper.toDomain(prismaUser);
    }

    async save(user: User): Promise<void> {
        const data = UserMapper.toPrisma(user);

        await this.prisma.user.upsert({
            where: { id: user.id },
            create: data,
            update: data,
        });
    }

    async update(id: string, user: Partial<User>): Promise<User> {
        const data = UserMapper.toPrismaUpdate(user);

        const prismaUser = await this.prisma.user.update({
            where: { id },
            data,
            include: {
                businessInterests: {
                    select: { businessInterestId: true },
                },
            },
        });

        return UserMapper.toDomain(prismaUser);
    }

    async updateLastLogin(id: string): Promise<void> {
        await this.prisma.user.update({
            where: { id },
            data: {
                lastLoginAt: new Date(),
            },
        });
    }

    async delete(id: string): Promise<void> {
        await this.prisma.user.delete({
            where: { id },
        });
    }

    async countByRole(role: 'ADMIN' | 'USER'): Promise<number> {
        return this.prisma.user.count({
            where: { role },
        });
    }
}