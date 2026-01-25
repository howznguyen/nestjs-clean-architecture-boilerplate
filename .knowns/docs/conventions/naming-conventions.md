---
title: Naming Conventions
createdAt: '2026-01-16T07:05:29.500Z'
updatedAt: '2026-01-16T07:17:08.535Z'
description: File and code naming standards
tags:
  - conventions
  - naming
---
# Naming Conventions

> File and code naming standards

**Related**: @doc/guides/directory-structure

---

## File Naming

| Type | Pattern | Example |
|------|---------|---------|
| Controller | `{entity}.controller.ts` | `user.controller.ts` |
| Use Case | `{action}-{entity}.use-case.ts` | `create-user.use-case.ts` |
| Repository Port | `{entity}.repository.ts` | `user.repository.ts` |
| Repository Impl | `prisma-{entity}.repository.ts` | `prisma-user.repository.ts` |
| Mapper | `prisma-{entity}.mapper.ts` | `prisma-user.mapper.ts` |
| Request DTO | `{action}-{entity}.request.ts` | `create-user.request.ts` |
| Response DTO | `{entity}.response.ts` | `user.response.ts` |
| Domain Entity | `{entity}.entity.ts` | `user.entity.ts` |
| Value Object | `{name}.value-object.ts` | `email.value-object.ts` |
| Exception | `{entity}-{error}.exception.ts` | `user-not-found.exception.ts` |
| Domain Event | `{entity}-{action}.event.ts` | `order-created.event.ts` |
| Event Handler | `{entity}-event.handlers.ts` | `order-event.handlers.ts` |
| Guard | `{name}.guard.ts` | `jwt-auth.guard.ts` |
| Decorator | `{name}.decorator.ts` | `roles.decorator.ts` |

---

## Code Naming

| Type | Convention | Example |
|------|------------|---------|
| Class | PascalCase | `UserService` |
| Interface | PascalCase | `UserRepository` |
| Enum | PascalCase | `UserRole` |
| Enum Values | SCREAMING_SNAKE | `UserRole.ADMIN` |
| Method | camelCase | `findById()` |
| Variable | camelCase | `userId` |
| Constant | SCREAMING_SNAKE | `MAX_RETRY_COUNT` |
| Private field | _camelCase | `_cache` |

---

## See Also

- @doc/guides/directory-structure - Where files go
- @doc/conventions/implementation-checklist - Feature checklist
