import { InviteCode as PrismaInviteCode } from '@prisma/client';
import { InviteCode, InviteCodeStatus } from '@/domain/invite-system';
import { UniqueEntityID } from '@/core/entities';

/**
 * Mapper for converting between Prisma InviteCode model and Domain InviteCode entity
 */
export class InviteCodeMapper {
  /**
   * Convert Prisma InviteCode model to Domain InviteCode entity
   */
  static toDomain(prismaInviteCode: PrismaInviteCode): InviteCode {
    return InviteCode.create(
      {
        code: prismaInviteCode.code,
        status: prismaInviteCode.status as InviteCodeStatus,
        maxUses: prismaInviteCode.maxUses,
        currentUses: prismaInviteCode.currentUses,
        expiresAt: prismaInviteCode.expiresAt,
        createdById: prismaInviteCode.createdById,
        createdAt: prismaInviteCode.createdAt,
        updatedAt: prismaInviteCode.updatedAt,
      },
      new UniqueEntityID(prismaInviteCode.id),
    );
  }

  /**
   * Convert Domain InviteCode entity to Prisma InviteCode model data
   * Returns data suitable for Prisma create/update operations
   */
  static toPrisma(inviteCode: InviteCode): Omit<PrismaInviteCode, 'createdAt' | 'updatedAt'> {
    return {
      id: inviteCode.id,
      code: inviteCode.code,
      status: inviteCode.status,
      maxUses: inviteCode.maxUses,
      currentUses: inviteCode.currentUses,
      expiresAt: inviteCode.expiresAt || null,
      createdById: inviteCode.createdById,
    };
  }

  /**
   * Convert Domain InviteCode entity to Prisma create input
   */
  static toPrismaCreate(inviteCode: InviteCode) {
    return {
      id: inviteCode.id,
      code: inviteCode.code,
      status: inviteCode.status,
      maxUses: inviteCode.maxUses,
      currentUses: inviteCode.currentUses,
      expiresAt: inviteCode.expiresAt || null,
      createdById: inviteCode.createdById,
    };
  }

  /**
   * Convert Domain InviteCode entity to Prisma update input
   */
  static toPrismaUpdate(inviteCode: Partial<InviteCode>) {
    const data: any = {};

    if (inviteCode.code !== undefined) data.code = inviteCode.code;
    if (inviteCode.status !== undefined) data.status = inviteCode.status;
    if (inviteCode.maxUses !== undefined) data.maxUses = inviteCode.maxUses;
    if (inviteCode.currentUses !== undefined) data.currentUses = inviteCode.currentUses;
    if (inviteCode.expiresAt !== undefined) data.expiresAt = inviteCode.expiresAt;
    if (inviteCode.createdById !== undefined) data.createdById = inviteCode.createdById;

    return data;
  }
}
