---
title: README
createdAt: "2026-01-16T07:04:50.250Z"
updatedAt: "2026-01-16T07:11:58.091Z"
description: Overview of Clean Architecture patterns for NestJS + Prisma
tags:
  - overview
  - guide
---

# Clean Architecture Patterns for NestJS + Prisma

> A comprehensive guide to implementing Clean Architecture with NestJS and Prisma ORM.

---

## Overview

This documentation provides reusable patterns for building scalable, maintainable backend applications using Clean Architecture principles.

## Tech Stack

- **NestJS** - Node.js framework
- **Prisma** - ORM
- **TypeScript** - Type safety
- **class-validator / class-transformer** - Validation & serialization
- **Swagger/OpenAPI** - API documentation

## Documentation Structure

### Architecture

- @doc/architecture/layer-architecture - 3-layer overview
- @doc/architecture/request-flow - HTTP request processing

### Patterns

- @doc/patterns/entity-pattern - Domain entities
- @doc/patterns/value-object-pattern - Immutable value types
- @doc/patterns/use-case-pattern - Business logic
- @doc/patterns/repository-pattern - Data access
- @doc/patterns/mapper-pattern - Prisma ↔ Domain
- @doc/patterns/controller-pattern - HTTP handlers
- @doc/patterns/dto-pattern - Request/Response
- @doc/patterns/exception-pattern - Error handling
- @doc/patterns/guards-pattern - Auth & authorization
- @doc/patterns/module-pattern - DI registration
- @doc/patterns/domain-events-pattern - Event-driven
- @doc/patterns/unit-of-work-pattern - Transactions

### Conventions

- @doc/conventions/naming-conventions - File & code naming
- @doc/conventions/implementation-checklist - Feature checklist

### Guides

- @doc/guides/directory-structure - Folder organization
- @doc/guides/pagination-and-filtering - API query params

## Key Principles

1. **Dependency Rule** - Dependencies point inward (toward Domain)
2. **Domain Independence** - Domain layer has no external dependencies
3. **Port/Adapter Pattern** - Abstract classes define contracts
4. **Single Responsibility** - One use case = one operation
5. **Immutability** - Entities accessed via getters

## Getting Started

1. Read @doc/architecture/layer-architecture to understand the 3-layer structure
2. Review @doc/guides/directory-structure for folder organization
3. Use @doc/conventions/implementation-checklist when adding new features
4. Reference individual patterns as needed
