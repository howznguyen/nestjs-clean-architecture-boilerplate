---
title: Request Flow
createdAt: '2026-01-16T07:04:50.871Z'
updatedAt: '2026-01-16T07:17:08.194Z'
description: HTTP request processing flow through all layers
tags:
  - architecture
  - flow
---
# Request Processing Flow

> HTTP request lifecycle through all layers

**Related**: @doc/architecture/layer-architecture

---

## Flow Diagram

```
HTTP Request
    │
    ▼
┌─────────────────────────────────────────┐
│ 1. Global Middleware                    │
│    - Authentication (attach user)       │
│    - Logging, CORS                      │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ 2. ValidationPipe (Global)              │
│    - whitelist: true                    │
│    - forbidNonWhitelisted: true         │
│    - transform: true                    │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ 3. Guards (@UseGuards)                  │
│    - JwtAuthGuard: Verify token         │
│    - RolesGuard: Check permissions      │
│    See: @doc/patterns/guards-pattern    │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ 4. Controller                           │
│    - Route handling                     │
│    - Delegates to Use Case              │
│    See: @doc/patterns/controller-pattern│
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ 5. Use Case (Application Layer)         │
│    - Business logic                     │
│    - Repository calls                   │
│    See: @doc/patterns/use-case-pattern  │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ 6. Repository (Infrastructure)          │
│    - Prisma operations                  │
│    - Entity ↔ Prisma mapping            │
│    See: @doc/patterns/repository-pattern│
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│ 7. Response Interceptor                 │
│    - StandardResponseInterceptor        │
│    - Entity → DTO transformation        │
│    - Pagination wrapper                 │
└─────────────────────────────────────────┘
    │
    ▼
HTTP Response
```

---

## Standard Response Format

```json
{
  "success": true,
  "message": "Operation completed",
  "data": { ... },
  "pagination": {
    "count": 100,
    "limit": 10,
    "offset": 0,
    "totalPages": 10,
    "currentPage": 1,
    "hasNext": true,
    "hasPrev": false
  },
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

---

## See Also

- @doc/architecture/layer-architecture - Layer overview
- @doc/patterns/controller-pattern - HTTP handling
- @doc/patterns/guards-pattern - Authentication
