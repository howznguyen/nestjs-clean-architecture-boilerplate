---
title: Directory Structure
createdAt: '2026-01-16T07:05:30.866Z'
updatedAt: '2026-01-16T07:17:45.005Z'
description: Project folder organization
tags:
  - guides
  - structure
---
# Directory Structure

> Project folder organization

**Related**: @doc/architecture/layer-architecture, @doc/conventions/naming-conventions

---

## Full Structure

```
src/
├── core/                          # Shared kernel
│   ├── entities/                  # Base Entity class
│   ├── value-objects/             # Base ValueObject class
│   ├── exceptions/                # Domain exceptions
│   ├── filters/                   # Global exception filter
│   ├── validators/                # Custom validators
│   └── modules/                   # Shared modules
│
├── domain/                        # Domain Layer
│   └── {module}/
│       ├── entities/              # Domain entities
│       ├── enums/                 # Domain enums
│       └── events/                # Domain events
│
├── application/                   # Application Layer
│   └── {module}/
│       ├── ports/                 # Repository interfaces
│       ├── use-cases/             # Business logic
│       └── event-handlers/        # Domain event handlers
│
└── infra/                         # Infrastructure Layer
    ├── http/
    │   ├── controllers/           # HTTP controllers
    │   ├── dtos/                  # Request/Response DTOs
    │   ├── guards/                # Auth guards
    │   ├── decorators/            # Custom decorators
    │   └── interceptors/          # Response interceptors
    │
    └── persistence/prisma/
        ├── mapper/                # Prisma ↔ Domain mappers
        ├── repositories/          # Repository implementations
        └── services/              # Prisma-related services
```

---

## Layer Mapping

| Layer | Path | Patterns |
|-------|------|----------|
| **Domain** | `src/domain/{module}/` | @doc/patterns/entity-pattern, @doc/patterns/value-object-pattern |
| **Application** | `src/application/{module}/` | @doc/patterns/use-case-pattern, @doc/patterns/repository-pattern |
| **Infrastructure** | `src/infra/` | @doc/patterns/controller-pattern, @doc/patterns/mapper-pattern |

---

## Module Organization

Each feature module follows this structure:

```
{module}/
├── domain/{module}/
│   ├── entities/
│   ├── enums/
│   └── events/
├── application/{module}/
│   ├── ports/
│   ├── use-cases/{entity}/
│   └── event-handlers/
└── infra/
    ├── http/controllers/{module}/
    ├── http/dtos/{module}/
    └── persistence/prisma/
        ├── mapper/
        └── repositories/
```

---

## See Also

- @doc/architecture/layer-architecture - Layer overview
- @doc/conventions/naming-conventions - File naming
