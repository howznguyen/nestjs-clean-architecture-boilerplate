import { BusinessInterest as PrismaBusinessInterest } from '@prisma/client';
import { BusinessInterest } from '@/domain/user-management';
import { UniqueEntityID } from '@/core/entities';

/**
 * Mapper for converting between Prisma BusinessInterest model and Domain BusinessInterest entity
 */
export class BusinessInterestMapper {
  /**
   * Convert Prisma BusinessInterest model to Domain BusinessInterest entity
   */
  static toDomain(prismaBusinessInterest: PrismaBusinessInterest): BusinessInterest {
    return BusinessInterest.create(
      {
        name: prismaBusinessInterest.name,
        slug: prismaBusinessInterest.slug,
        createdAt: prismaBusinessInterest.createdAt,
        updatedAt: prismaBusinessInterest.updatedAt,
      },
      new UniqueEntityID(prismaBusinessInterest.id),
    );
  }

  /**
   * Convert Domain BusinessInterest entity to Prisma BusinessInterest model data
   * Returns data suitable for Prisma create/update operations
   */
  static toPrisma(businessInterest: BusinessInterest): Omit<PrismaBusinessInterest, 'createdAt' | 'updatedAt'> {
    return {
      id: businessInterest.id,
      name: businessInterest.name,
      slug: businessInterest.slug,
    };
  }

  /**
   * Convert Domain BusinessInterest entity to Prisma create input
   */
  static toPrismaCreate(businessInterest: BusinessInterest) {
    return {
      id: businessInterest.id,
      name: businessInterest.name,
      slug: businessInterest.slug,
    };
  }

  /**
   * Convert Domain BusinessInterest entity to Prisma update input
   */
  static toPrismaUpdate(businessInterest: Partial<BusinessInterest>) {
    const data: any = {};

    if (businessInterest.name !== undefined) data.name = businessInterest.name;
    if (businessInterest.slug !== undefined) data.slug = businessInterest.slug;

    return data;
  }
}
