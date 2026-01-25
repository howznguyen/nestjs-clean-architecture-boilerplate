---
title: Use Case Pattern
createdAt: '2026-01-16T07:05:05.939Z'
updatedAt: '2026-01-16T07:14:05.922Z'
description: Business logic encapsulation (Query and Command)
tags:
  - patterns
  - application
  - use-case
---
# Use Case Pattern

> Business logic in `src/application/{module}/use-cases/{entity}/`

**Related**: @doc/patterns/repository-pattern, @doc/patterns/entity-pattern

---

## Query Use Case (Read-Only)

```typescript
// get-{entity}-by-id.use-case.ts
import { Injectable, Inject, NotFoundException } from "@nestjs/common";

@Injectable()
export class GetUserByIdUseCase {
  constructor(
    @Inject("USER_REPOSITORY")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }
}
```

---

## Command Use Case (Write Operations)

```typescript
// create-{entity}.use-case.ts
export interface CreateUserInput {
  email: string;
  fullName: string;
}

@Injectable()
export class CreateUserUseCase {
  private readonly logger = new Logger(CreateUserUseCase.name);

  constructor(
    @Inject("USER_REPOSITORY")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    this.logger.log(`Creating user: ${input.email}`);

    // 1. Check preconditions
    await this.checkUniqueness(input);

    // 2. Create domain entity
    const user = User.create({
      email: input.email,
      fullName: input.fullName,
    });

    // 3. Persist entity
    const savedUser = await this.userRepository.save(user);

    this.logger.log(`User created: ${savedUser.id}`);
    return savedUser;
  }

  private async checkUniqueness(input: CreateUserInput): Promise<void> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictException(`Email ${input.email} already exists`);
    }
  }
}
```

---

## List Use Case with Pagination

```typescript
// get-all-{entities}.use-case.ts
@Injectable()
export class GetAllUsersUseCase {
  constructor(
    @Inject("USER_REPOSITORY")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(params: StandardRequest): Promise<PaginatedResult<User>> {
    return await this.userRepository.findAll(params);
  }
}
```

---

## Best Practices

1. **One use case = one operation**
2. **Inject repositories via ports** (see @doc/patterns/repository-pattern)
3. **Use domain entities** (see @doc/patterns/entity-pattern)
4. **Log start and completion**
5. **Validate preconditions first**

---

## See Also

- @doc/patterns/repository-pattern - Data access
- @doc/patterns/entity-pattern - Domain entities
- @doc/patterns/exception-pattern - Error handling
