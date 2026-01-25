---
title: DTO Pattern
createdAt: '2026-01-16T07:05:18.850Z'
updatedAt: '2026-01-16T07:15:16.043Z'
description: Request validation and Response serialization
tags:
  - patterns
  - infrastructure
  - dto
---
# DTO Pattern

> Request/Response objects in `src/infra/http/dtos/{module}/`

**Related**: @doc/patterns/controller-pattern

---

## Request DTO (Validation)

```typescript
// create-{entity}.request.ts
import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateUserRequest {
  @ApiProperty({
    description: "User email address",
    example: "user@example.com",
  })
  @IsNotEmpty()
  @IsEmail({}, { message: "Invalid email format" })
  email: string;

  @ApiProperty({
    description: "User full name",
    example: "John Doe",
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phoneNumber?: string;
}
```

---

## Response DTO (Serialization)

```typescript
// {entity}.response.ts
import { ApiProperty } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";

export class UserResponse {
  @Expose()
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @Expose()
  @ApiProperty({ example: "user@example.com" })
  email: string;

  @Expose()
  @ApiProperty({ example: "John Doe" })
  fullName: string;

  @Expose()
  @ApiProperty({ example: "ACTIVE" })
  status: string;

  @Expose()
  @ApiProperty({ example: false })
  isArchived: boolean;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  // Nested DTO
  @Expose()
  @Type(() => ProfileResponse)
  @ApiProperty({ type: ProfileResponse, nullable: true })
  profile: ProfileResponse | null;
}
```

---

## Common Validators

| Decorator | Usage |
|-----------|-------|
| `@IsString()` | String type |
| `@IsNotEmpty()` | Required field |
| `@IsOptional()` | Optional field |
| `@IsEmail()` | Email format |
| `@IsEnum(Enum)` | Enum value |
| `@MinLength(n)` | Min string length |
| `@MaxLength(n)` | Max string length |
| `@ValidateNested()` | Nested object |
| `@Type(() => Dto)` | Transform nested |

---

## Key Rules

| Rule | Request | Response |
|------|---------|----------|
| **Validation** | class-validator | - |
| **Serialization** | - | @Expose() on ALL fields |
| **Swagger** | @ApiProperty | @ApiProperty |
| **Nested** | @ValidateNested + @Type | @Type only |

---

## See Also

- @doc/patterns/controller-pattern - Using DTOs
- @doc/guides/pagination-and-filtering - Query params
