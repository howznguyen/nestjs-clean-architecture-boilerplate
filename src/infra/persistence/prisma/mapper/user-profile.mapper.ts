import { UserProfile as PrismaUserProfile } from '@prisma/client';
import { UserProfile } from '@/domain/user-management';
import { UniqueEntityID } from '@/core/entities';

/**
 * Mapper for converting between Prisma UserProfile model and Domain UserProfile entity
 */
export class UserProfileMapper {
  /**
   * Convert Prisma UserProfile model to Domain UserProfile entity
   */
  static toDomain(prismaUserProfile: PrismaUserProfile): UserProfile {
    return UserProfile.create(
      {
        bio: prismaUserProfile.bio,
        avatar: prismaUserProfile.avatar,
        address: prismaUserProfile.address,
        userId: prismaUserProfile.userId,
      },
      new UniqueEntityID(prismaUserProfile.id),
    );
  }

  /**
   * Convert Domain UserProfile entity to Prisma UserProfile model data
   * Returns data suitable for Prisma create/update operations
   */
  static toPrisma(userProfile: UserProfile): Omit<PrismaUserProfile, 'id'> {
    return {
      bio: userProfile.bio || null,
      avatar: userProfile.avatar || null,
      address: userProfile.address || null,
      userId: userProfile.userId,
    };
  }

  /**
   * Convert Domain UserProfile entity to Prisma create input
   */
  static toPrismaCreate(userProfile: UserProfile) {
    return {
      id: userProfile.id,
      bio: userProfile.bio || null,
      avatar: userProfile.avatar || null,
      address: userProfile.address || null,
      userId: userProfile.userId,
    };
  }

  /**
   * Convert Domain UserProfile entity to Prisma update input
   */
  static toPrismaUpdate(userProfile: Partial<UserProfile>) {
    const data: any = {};

    if (userProfile.bio !== undefined) data.bio = userProfile.bio;
    if (userProfile.avatar !== undefined) data.avatar = userProfile.avatar;
    if (userProfile.address !== undefined) data.address = userProfile.address;

    return data;
  }
}
