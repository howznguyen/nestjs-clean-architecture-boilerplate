---
title: Layer Architecture
createdAt: '2026-01-16T07:04:50.565Z'
updatedAt: '2026-01-16T07:16:40.928Z'
description: Overview of the 3-layer architecture
tags:
  - architecture
  - overview
---
# Layer Architecture

> 3-layer Clean Architecture overview

**Related**: @doc/guides/directory-structure, @doc/architecture/request-flow

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    DOMAIN LAYER                         │
│  src/domain/                                            │
│  ├── Entities (User, Order, Product)                    │
│  ├── Value Objects (Email, Money, Address)              │
│  └── Enums (Status, Type, Role)                         │
└─────────────────────────────────────────────────────────┘
                          ▲
                          │ depends on
┌─────────────────────────────────────────────────────────┐
│                  APPLICATION LAYER                      │
│  src/application/                                       │
│  ├── Use Cases (CreateUser, GetAllOrders)               │
│  ├── Ports (UserRepository, PaymentPort)                │
│  └── Event Handlers (OrderEventHandlers)                │
└─────────────────────────────────────────────────────────┘
                          ▲
                          │ implements
┌─────────────────────────────────────────────────────────┐
│                 INFRASTRUCTURE LAYER                    │
│  src/infra/                                             │
│  ├── http/ (Controllers, Guards, Interceptors, DTOs)    │
│  ├── persistence/prisma/ (Repositories, Mappers)        │
│  ├── external-services/ (Auth, Email, Payment)          │
│  └── queue/ (Background job processors)                 │
└─────────────────────────────────────────────────────────┘
```

---

## Layer Responsibilities

### Domain Layer
- **Entities** - Business objects with identity (see @doc/patterns/entity-pattern)
- **Value Objects** - Immutable types (see @doc/patterns/value-object-pattern)
- **Enums** - Domain constants
- **Events** - State change notifications (see @doc/patterns/domain-events-pattern)

### Application Layer
- **Use Cases** - Business logic (see @doc/patterns/use-case-pattern)
- **Ports** - Repository interfaces (see @doc/patterns/repository-pattern)
- **Event Handlers** - Process domain events

### Infrastructure Layer
- **Controllers** - HTTP handlers (see @doc/patterns/controller-pattern)
- **DTOs** - Request/Response (see @doc/patterns/dto-pattern)
- **Guards** - Authentication (see @doc/patterns/guards-pattern)
- **Repositories** - Prisma implementations
- **Mappers** - Prisma ↔ Domain (see @doc/patterns/mapper-pattern)

---

## Key Principles

| Principle | Description |
|-----------|-------------|
| **Dependency Rule** | Dependencies point inward (toward Domain) |
| **Domain Independence** | Domain has no external dependencies |
| **Port/Adapter** | Abstract classes define contracts |
| **Single Responsibility** | One use case = one operation |

---

## See Also

- @doc/guides/directory-structure - Folder organization
- @doc/architecture/request-flow - HTTP processing flow
