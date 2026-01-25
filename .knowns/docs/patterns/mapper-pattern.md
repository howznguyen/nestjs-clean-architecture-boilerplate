---
title: Mapper Pattern
createdAt: '2026-01-16T07:05:06.698Z'
updatedAt: '2026-01-16T07:14:34.839Z'
description: Prisma to Domain entity conversion
tags:
  - patterns
  - infrastructure
  - prisma
---
# Mapper Pattern

> Prisma ↔ Domain conversion in `src/infra/persistence/prisma/mapper/`

**Related**: @doc/patterns/repository-pattern, @doc/patterns/entity-pattern

---

## Required Methods (5)

| Method | Purpose |
|--------|---------|
| `toDomain` | Prisma → Domain (with relations) |
| `toDomainSimple` | Prisma → Domain (no relations) |
| `toPrisma` | Domain → Prisma create input |
| `toPrismaUpdate` | Domain → Prisma update input |
| `toDomainArray` | Batch conversion |

---

## Type Definitions

```typescript
import { User as PrismaUser, Profile as PrismaProfile, Prisma } from "@prisma/client";

type PrismaUserWithRelations = PrismaUser & {
  profile?: PrismaProfile | null;
};
```

---

## Implementation

```typescript
export class PrismaUserMapper {
  // With relations
  static toDomain(prisma: PrismaUserWithRelations): User {
    return User.create({
      email: prisma.email,
      fullName: prisma.fullName,
      status: prisma.status as UserStatus,
      isArchived: prisma.isArchived,
      createdAt: prisma.createdAt,
      updatedAt: prisma.updatedAt,
    }, prisma.id);
  }

  // Without relations (prevents circular refs)
  static toDomainSimple(prisma: PrismaUser): User {
    return User.create({ ... }, prisma.id);
  }

  // Create input
  static toPrisma(user: User): Prisma.UserUncheckedCreateInput {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      status: user.status,
      isArchived: user.isArchived,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  // Update input (excludes id, createdAt)
  static toPrismaUpdate(user: User): Prisma.UserUpdateInput {
    return {
      email: user.email,
      fullName: user.fullName,
      status: user.status,
      isArchived: user.isArchived,
      updatedAt: user.updatedAt,
    };
  }

  // Batch
  static toDomainArray(prismaUsers: PrismaUserWithRelations[]): User[] {
    return prismaUsers.map((u) => PrismaUserMapper.toDomain(u));
  }
}
```

---

## Best Practices

1. **Cast enums** - `prisma.status as UserStatus`
2. **Handle nullability** - `value ?? null`
3. **Use toDomainSimple** - For nested entities
4. **Static methods** - No instance needed

---

## See Also

- @doc/patterns/repository-pattern - Using mappers
- @doc/patterns/entity-pattern - Domain entities
