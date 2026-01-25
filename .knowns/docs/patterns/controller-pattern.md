---
title: Controller Pattern
createdAt: '2026-01-16T07:05:07.077Z'
updatedAt: '2026-01-16T07:15:15.640Z'
description: HTTP request handling with NestJS
tags:
  - patterns
  - infrastructure
  - http
---
# Controller Pattern

> HTTP handlers in `src/infra/http/controllers/{module}/`

**Related**: @doc/patterns/use-case-pattern, @doc/patterns/dto-pattern, @doc/patterns/guards-pattern

---

## Controller Structure

```typescript
import { Controller, Post, Get, Patch, Delete, Param, Body, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam } from "@nestjs/swagger";
import { StandardResponse, StandardRequestParam } from "@/core/modules/standard-response";
import { JwtAuthGuard } from "../guards/jwt-auth.guard";
import { Roles } from "../decorators/roles.decorator";

@Controller("users")
@ApiTags("Users")
@ApiBearerAuth("JWT")
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly getAllUsersUseCase: GetAllUsersUseCase,
  ) {}

  @Post()
  @StandardResponse({ message: "User created", type: UserResponse })
  @ApiOperation({ summary: "Create a new user" })
  @Roles("admin")
  async create(@Body() dto: CreateUserRequest) {
    return await this.createUserUseCase.execute(dto);
  }

  @Get()
  @StandardResponse({
    type: UserResponse,
    isPaginated: true,
    allowedSortFields: ["createdAt", "fullName"],
    allowedFilterFields: ["email", "status"],
  })
  async findAll(@StandardRequestParam() params: StandardRequest) {
    return await this.getAllUsersUseCase.execute(params);
  }

  @Get(":id")
  @StandardResponse({ message: "User retrieved", type: UserResponse })
  @ApiParam({ name: "id", description: "User UUID" })
  async findById(@Param("id") id: string) {
    return await this.getUserByIdUseCase.execute(id);
  }
}
```

---

## Required Decorators

### Class Level
```typescript
@Controller("entities")     // Route prefix
@ApiTags("Entities")        // Swagger grouping
@ApiBearerAuth("JWT")       // Auth documentation
@UseGuards(JwtAuthGuard)    // Authentication
```

### Method Level
```typescript
@Post() / @Get() / @Patch() / @Delete()
@StandardResponse({ type: ResponseDto, isPaginated: true })
@ApiOperation({ summary: "..." })
@Roles("admin")             // Role restriction
```

---

## Standard CRUD Endpoints

| Method | Path | Use Case | Returns |
|--------|------|----------|---------|
| POST | / | CreateUseCase | Entity |
| GET | / | GetAllUseCase | Paginated list |
| GET | /:id | GetByIdUseCase | Single entity |
| PATCH | /:id | UpdateUseCase | Updated entity |
| DELETE | /:id | DeleteUseCase | void |

---

## Best Practices

1. **Inject use cases** - Not repositories
2. **Use @StandardResponse** - For all endpoints
3. **Validate with DTOs** (see @doc/patterns/dto-pattern)
4. **Document with Swagger**
5. **Handle auth with guards** (see @doc/patterns/guards-pattern)

---

## See Also

- @doc/patterns/use-case-pattern - Business logic
- @doc/patterns/dto-pattern - Request/Response
- @doc/patterns/guards-pattern - Authentication
