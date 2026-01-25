---
title: Entity Pattern
createdAt: '2026-01-16T07:05:04.995Z'
updatedAt: '2026-01-16T07:13:28.246Z'
description: Domain entity structure and implementation
tags:
  - patterns
  - domain
  - entity
---
# Entity Pattern

> Domain entities in `src/domain/{module}/entities/`

**Related**: @doc/patterns/value-object-pattern, @doc/patterns/domain-events-pattern

---

## Base Entity

```typescript
// src/core/entities/entity.ts
import { UniqueEntityID } from "./unique-entity-id";

export abstract class Entity<T> {
  protected readonly _id: UniqueEntityID;
  protected props: T;

  constructor(props: T, id?: string) {
    this._id = new UniqueEntityID(id);
    this.props = props;
  }

  get id(): string {
    return this._id.toString();
  }

  public toPlain(): Record<string, unknown> {
    return { id: this.id, ...this.props };
  }
}
```

---

## Domain Entity Structure

```typescript
// src/domain/{module}/entities/{entity}.entity.ts

interface UserProps {
  email: string;
  fullName: string;
  status: UserStatus;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class User extends Entity<UserProps> {
  // 1. GETTERS - Read-only access
  get email(): string { return this.props.email; }
  get fullName(): string { return this.props.fullName; }
  get status(): UserStatus { return this.props.status; }
  get isArchived(): boolean { return this.props.isArchived; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // 2. DOMAIN METHODS - Business logic
  public archive(): void {
    this.props.isArchived = true;
    this.props.updatedAt = new Date();
  }

  public updateInfo(data: { fullName?: string }): void {
    if (data.fullName) this.props.fullName = data.fullName;
    this.props.updatedAt = new Date();
  }

  // 3. FACTORY METHOD - Create with defaults
  public static create(props: Partial<UserProps>, id?: string): User {
    const now = new Date();
    return new User({
      email: props.email ?? "",
      fullName: props.fullName ?? "",
      status: props.status ?? UserStatus.ACTIVE,
      isArchived: props.isArchived ?? false,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
    }, id);
  }
}
```

---

## Key Patterns

| Pattern | Description |
|---------|-------------|
| **Props Interface** | Defines structure of entity data |
| **Getters** | Read-only access to properties |
| **Domain Methods** | Business logic (archive, update, etc.) |
| **Factory Method** | `create()` with sensible defaults |

---

## See Also

- @doc/patterns/value-object-pattern - For complex property types
- @doc/patterns/domain-events-pattern - For state change notifications
- @doc/patterns/mapper-pattern - For Prisma conversion
