---
title: Unit of Work Pattern
createdAt: '2026-01-16T07:05:20.756Z'
updatedAt: '2026-01-16T07:16:40.348Z'
description: Transaction management pattern
tags:
  - patterns
  - infrastructure
  - transaction
---
# Unit of Work Pattern

> Transaction management in `src/infra/persistence/prisma/`

**Related**: @doc/patterns/repository-pattern, @doc/patterns/use-case-pattern

---

## Port Definition

```typescript
// src/application/ports/unit-of-work.port.ts
export abstract class UnitOfWorkPort {
  abstract run<T>(task: () => Promise<T>): Promise<T>;
}
```

---

## Prisma Implementation

```typescript
// src/infra/persistence/prisma/prisma-unit-of-work.ts
@Injectable()
export class PrismaUnitOfWork extends UnitOfWorkPort {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async run<T>(task: () => Promise<T>): Promise<T> {
    return await this.prisma.$transaction(async () => {
      return await task();
    });
  }
}
```

---

## Usage in Use Case

```typescript
@Injectable()
export class CreateOrderUseCase {
  constructor(
    private readonly unitOfWork: UnitOfWorkPort,
    @Inject("ORDER_REPOSITORY")
    private readonly orderRepository: OrderRepository,
    @Inject("INVENTORY_REPOSITORY")
    private readonly inventoryRepository: InventoryRepository,
  ) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    return await this.unitOfWork.run(async () => {
      // All operations in single transaction
      const order = Order.create(input);
      await this.orderRepository.save(order);
      await this.inventoryRepository.decrementStock(input.productId, input.quantity);
      return order;
    });
    // If any step fails, ALL are rolled back
  }
}
```

---

## Key Benefits

| Benefit | Description |
|---------|-------------|
| **Atomicity** | All succeed or fail together |
| **Consistency** | Database stays valid |
| **Isolation** | Changes hidden until commit |
| **Durability** | Committed changes persist |

---

## See Also

- @doc/patterns/repository-pattern - Using in repositories
- @doc/patterns/use-case-pattern - Using in use cases
- @doc/patterns/module-pattern - DI registration
