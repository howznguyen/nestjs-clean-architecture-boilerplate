import { EmailVerification as PrismaEmailVerification } from '@prisma/client';
import { EmailVerification } from '@/domain/auth';
import { UniqueEntityID } from '@/core/entities';

/**
 * Mapper for converting between Prisma EmailVerification model and Domain EmailVerification entity
 */
export class EmailVerificationMapper {
  /**
   * Convert Prisma EmailVerification model to Domain EmailVerification entity
   */
  static toDomain(prismaEmailVerification: PrismaEmailVerification): EmailVerification {
    return EmailVerification.create(
      {
        email: prismaEmailVerification.email,
        code: prismaEmailVerification.code,
        expiresAt: prismaEmailVerification.expiresAt,
        verified: prismaEmailVerification.verified,
        userId: prismaEmailVerification.userId,
        createdAt: prismaEmailVerification.createdAt,
      },
      new UniqueEntityID(prismaEmailVerification.id),
    );
  }

  /**
   * Convert Domain EmailVerification entity to Prisma EmailVerification model data
   * Returns data suitable for Prisma create/update operations
   */
  static toPrisma(emailVerification: EmailVerification): Omit<PrismaEmailVerification, 'createdAt' | 'updatedAt'> {
    return {
      id: emailVerification.id,
      email: emailVerification.email,
      code: emailVerification.code,
      expiresAt: emailVerification.expiresAt,
      verified: emailVerification.verified,
      userId: emailVerification.userId || null,
    };
  }

  /**
   * Convert Domain EmailVerification entity to Prisma create input
   */
  static toPrismaCreate(emailVerification: EmailVerification) {
    return {
      id: emailVerification.id,
      email: emailVerification.email,
      code: emailVerification.code,
      expiresAt: emailVerification.expiresAt,
      verified: emailVerification.verified,
      userId: emailVerification.userId || null,
    };
  }

  /**
   * Convert Domain EmailVerification entity to Prisma update input
   */
  static toPrismaUpdate(emailVerification: Partial<EmailVerification>) {
    const data: any = {};

    if (emailVerification.email !== undefined) data.email = emailVerification.email;
    if (emailVerification.code !== undefined) data.code = emailVerification.code;
    if (emailVerification.expiresAt !== undefined) data.expiresAt = emailVerification.expiresAt;
    if (emailVerification.verified !== undefined) data.verified = emailVerification.verified;
    if (emailVerification.userId !== undefined) data.userId = emailVerification.userId;

    return data;
  }
}
