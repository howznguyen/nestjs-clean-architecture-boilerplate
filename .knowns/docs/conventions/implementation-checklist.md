---
title: Implementation Checklist
createdAt: '2026-01-16T07:05:29.863Z'
updatedAt: '2026-01-16T07:17:44.658Z'
description: Step-by-step checklist for new features
tags:
  - conventions
  - checklist
---
# Implementation Checklist

> Feature implementation checklist

**Related**: @doc/conventions/naming-conventions, @doc/guides/directory-structure

---

## Domain Layer

`src/domain/{module}/`

- [ ] Create entity (see @doc/patterns/entity-pattern)
  - [ ] Define Props interface
  - [ ] Implement getters
  - [ ] Implement domain methods
  - [ ] Implement `static create()`
- [ ] Define enums (if needed)
- [ ] Create value objects (see @doc/patterns/value-object-pattern)
- [ ] Create domain events (see @doc/patterns/domain-events-pattern)

---

## Application Layer

`src/application/{module}/`

- [ ] Create repository port (see @doc/patterns/repository-pattern)
  - [ ] findById, findByX, findAll, save, update, delete
- [ ] Create use cases (see @doc/patterns/use-case-pattern)
  - [ ] Query use cases (GetById, GetAll)
  - [ ] Command use cases (Create, Update, Delete)
- [ ] Add logging (start, success, error)
- [ ] Create event handlers (if using events)

---

## Infrastructure Layer

`src/infra/`

### Persistence

- [ ] Create mapper with 5 methods (see @doc/patterns/mapper-pattern)
  - [ ] toDomain, toDomainSimple
  - [ ] toPrisma, toPrismaUpdate
  - [ ] toDomainArray
- [ ] Create repository implementation
- [ ] Define allowedFilterFields and allowedSortFields

### HTTP

- [ ] Create Request DTOs (see @doc/patterns/dto-pattern)
- [ ] Create Response DTOs
- [ ] Create controller (see @doc/patterns/controller-pattern)
- [ ] Add Swagger documentation

---

## Module Registration

- [ ] Register use cases (see @doc/patterns/module-pattern)
- [ ] Bind repository port to implementation
- [ ] Register event handlers
- [ ] Export providers

---

## Security

- [ ] Add guards (see @doc/patterns/guards-pattern)
- [ ] Add @Roles() for authorization
- [ ] Add @Public() for public endpoints

---

## See Also

- @doc/conventions/naming-conventions - File naming
- @doc/guides/directory-structure - Folder organization
