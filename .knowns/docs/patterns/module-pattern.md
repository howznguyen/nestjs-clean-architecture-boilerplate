---
title: Module Pattern
createdAt: '2026-01-16T07:05:19.975Z'
updatedAt: '2026-01-16T07:16:12.274Z'
description: NestJS module registration and DI binding
tags:
  - patterns
  - infrastructure
  - nestjs
---
# Module Pattern

> NestJS module registration in `src/application/{module}/`

**Related**: @doc/patterns/repository-pattern, @doc/patterns/use-case-pattern

---

## Module Structure

```typescript
import { Module } from "@nestjs/common";
import { PrismaModule } from "@/infra/persistence/prisma/prisma.module";

// Controllers
import { UserController } from "@/infra/http/controllers/user/user.controller";

// Use Cases
import { CreateUserUseCase } from "./use-cases/user/create-user.use-case";
import { GetUserByIdUseCase } from "./use-cases/user/get-user-by-id.use-case";
import { GetAllUsersUseCase } from "./use-cases/user/get-all-users.use-case";

// Repository Implementations
import { PrismaUserRepository } from "@/infra/persistence/prisma/repositories/prisma-user.repository";

@Module({
  imports: [PrismaModule],
  controllers: [UserController],
  providers: [
    // Use Cases
    CreateUserUseCase,
    GetUserByIdUseCase,
    GetAllUsersUseCase,

    // Repository Binding
    {
      provide: "USER_REPOSITORY",
      useClass: PrismaUserRepository,
    },
  ],
  exports: ["USER_REPOSITORY"],
})
export class UserManagementModule {}
```

---

## Dependency Injection Patterns

### Pattern A: Token-based

```typescript
// Module
{ provide: "USER_REPOSITORY", useClass: PrismaUserRepository }

// Use Case
@Inject("USER_REPOSITORY")
private readonly userRepository: UserRepository;
```

### Pattern B: Abstract Class

```typescript
// Module
{ provide: UserRepository, useClass: PrismaUserRepository }

// Use Case (no @Inject needed)
constructor(private readonly userRepository: UserRepository) {}
```

---

## Module Sections

| Section | Contents |
|---------|----------|
| `imports` | Dependency modules |
| `controllers` | HTTP controllers |
| `providers` | Use cases + Repository bindings |
| `exports` | For other modules |

---

## See Also

- @doc/patterns/repository-pattern - Repository binding
- @doc/patterns/use-case-pattern - Provider registration
