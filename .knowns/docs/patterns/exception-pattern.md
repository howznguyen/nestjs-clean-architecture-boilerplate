---
title: Exception Pattern
createdAt: '2026-01-16T07:05:19.232Z'
updatedAt: '2026-01-16T07:15:45.060Z'
description: Domain exception handling
tags:
  - patterns
  - core
  - exception
---
# Exception Pattern

> Error handling in `src/core/exceptions/`

**Related**: @doc/patterns/use-case-pattern

---

## Base Domain Exception

```typescript
// src/core/exceptions/domain.exception.ts
import { HttpException, HttpStatus } from "@nestjs/common";

export interface ErrorDetails {
  field?: string;
  value?: unknown;
  reason?: string;
}

export abstract class DomainException extends HttpException {
  abstract readonly errorCode: string;
  readonly errorDetails?: ErrorDetails;

  constructor(message: string, status: HttpStatus, errorDetails?: ErrorDetails) {
    super(message, status);
    this.errorDetails = errorDetails;
  }

  getResponse() {
    return {
      message: this.message,
      error_code: this.errorCode,
      ...(this.errorDetails && { error: this.errorDetails }),
    };
  }
}
```

---

## Exception Categories

| Category | Status | error_code | Use Case |
|----------|--------|------------|----------|
| NotFound | 404 | `not_found` | Entity not found |
| Conflict | 409 | `already_exists` | Duplicate data |
| BadRequest | 400 | `validation_error` | Invalid input |
| Forbidden | 403 | `forbidden` | No permission |
| Unauthorized | 401 | `unauthorized` | Auth required |

---

## Custom Exception

```typescript
export class EntityNotFoundException extends DomainException {
  readonly errorCode = "not_found";

  constructor(entityName: string, id: string) {
    super(
      `${entityName} with ID ${id} not found`,
      HttpStatus.NOT_FOUND,
      { field: "id", value: id, reason: "Entity does not exist" },
    );
  }
}

// Usage
throw new EntityNotFoundException("User", userId);
```

---

## Response Format

```json
{
  "message": "User with ID abc123 not found",
  "error_code": "not_found",
  "error": {
    "field": "id",
    "value": "abc123",
    "reason": "Entity does not exist"
  }
}
```

---

## See Also

- @doc/patterns/use-case-pattern - Throwing exceptions
