---
title: Repository Pattern
createdAt: '2026-01-16T07:05:06.353Z'
updatedAt: '2026-01-16T07:14:34.474Z'
description: Data access abstraction with Port and Implementation
tags:
  - patterns
  - application
  - persistence
---
# Repository Pattern

> Data access abstraction

**Related**: @doc/patterns/mapper-pattern, @doc/patterns/use-case-pattern

---

## Locations

| Layer | Location |
|-------|----------|
| **Port** | `src/application/{module}/ports/{entity}.repository.ts` |
| **Implementation** | `src/infra/persistence/prisma/repositories/prisma-{entity}.repository.ts` |

---

## Repository Port (Abstract Class)

```typescript
// src/application/{module}/ports/{entity}.repository.ts
export interface PaginatedResult<T> {
  data: T[];
  count: number;
  limit: number;
  offset: number;
}

export abstract class UserRepository {
  abstract findById(id: string): Promise<User | null>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findAll(params: StandardRequest): Promise<PaginatedResult<User>>;
  abstract save(user: User): Promise<User>;
  abstract update(user: User): Promise<User>;
  abstract delete(id: string): Promise<void>;
}
```

---

## Prisma Implementation

```typescript
// src/infra/persistence/prisma/repositories/prisma-{entity}.repository.ts
@Injectable()
export class PrismaUserRepository extends UserRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queryService: PrismaQueryService,
  ) { super(); }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { profile: true },
    });
    return user ? PrismaUserMapper.toDomain(user) : null;
  }

  async findAll(params: StandardRequest): Promise<PaginatedResult<User>> {
    params.allowedFilterFields = ["email", "fullName", "status"];
    params.allowedSortFields = ["createdAt", "updatedAt", "fullName"];

    return await this.queryService.executeQuery(
      this.prisma, "user", params,
      { profile: true },
      PrismaUserMapper,
    );
  }

  async save(user: User): Promise<User> {
    const prismaUser = await this.prisma.user.create({
      data: PrismaUserMapper.toPrisma(user),
    });
    return PrismaUserMapper.toDomain(prismaUser);
  }
}
```

---

## Best Practices

1. **Return domain entities** - Not Prisma models
2. **Use mapper for conversion** (see @doc/patterns/mapper-pattern)
3. **Define allowed fields** - For filtering and sorting
4. **Include relations** - As needed for use cases

---

## See Also

- @doc/patterns/mapper-pattern - Prisma ↔ Domain conversion
- @doc/patterns/use-case-pattern - Using repositories
- @doc/patterns/module-pattern - DI registration
