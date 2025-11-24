import { User as PrismaUser } from '@prisma/client';
import { User, UserRole } from '@/domain/user-management';
import { UniqueEntityID } from '@/core/entities';

/**
 * Mapper for converting between Prisma User model and Domain User entity
 */
export class UserMapper {
  /**
   * Convert Prisma User model to Domain User entity
   */
  static toDomain(prismaUser: PrismaUser & { businessInterests?: { businessInterestId: string }[] }): User {
    const businessInterestIds = prismaUser.businessInterests?.map(bi => bi.businessInterestId) || [];

    return User.create(
      {
        email: prismaUser.email,
        username: prismaUser.username,
        password: prismaUser.password,
        firstName: prismaUser.firstName,
        lastName: prismaUser.lastName,
        role: prismaUser.role as UserRole,
        inviteCodeId: prismaUser.inviteCodeId,
        lastLoginAt: prismaUser.lastLoginAt,
        businessInterestIds,
        createdAt: prismaUser.createdAt,
        updatedAt: prismaUser.updatedAt,
      },
      new UniqueEntityID(prismaUser.id),
    );
  }

  /**
   * Convert Domain User entity to Prisma User model data
   * Returns data suitable for Prisma create/update operations
   */
  static toPrisma(user: User): Omit<PrismaUser, 'createdAt' | 'updatedAt'> {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      password: user.password,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      inviteCodeId: user.inviteCodeId || null,
      lastLoginAt: user.lastLoginAt || null,
    };
  }

  /**
   * Convert Domain User entity to Prisma create input
   */
  static toPrismaCreate(user: User) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      password: user.password,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      inviteCodeId: user.inviteCodeId || null,
      lastLoginAt: user.lastLoginAt || null,
    };
  }

  /**
   * Convert Domain User entity to Prisma update input
   */
  static toPrismaUpdate(user: Partial<User>) {
    const data: any = {};

    if (user.email !== undefined) data.email = user.email;
    if (user.username !== undefined) data.username = user.username;
    if (user.password !== undefined) data.password = user.password;
    if (user.firstName !== undefined) data.firstName = user.firstName;
    if (user.lastName !== undefined) data.lastName = user.lastName;
    if (user.role !== undefined) data.role = user.role;
    if (user.inviteCodeId !== undefined) data.inviteCodeId = user.inviteCodeId;
    if (user.lastLoginAt !== undefined) data.lastLoginAt = user.lastLoginAt;

    return data;
  }
}
