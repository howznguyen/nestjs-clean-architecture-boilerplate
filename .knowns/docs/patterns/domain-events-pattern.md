---
title: Domain Events Pattern
createdAt: '2026-01-16T07:05:20.401Z'
updatedAt: '2026-01-16T07:16:12.653Z'
description: Event-driven architecture with domain events
tags:
  - patterns
  - domain
  - events
---
# Domain Events Pattern

> Event-driven workflows in `src/domain/{module}/events/`

**Related**: @doc/patterns/entity-pattern

---

## Base Event

```typescript
// src/core/events/domain-event.ts
export abstract class DomainEvent<T = unknown> {
  public readonly occurredOn: Date;
  public readonly payload: T;

  constructor(payload: T) {
    this.occurredOn = new Date();
    this.payload = payload;
  }

  abstract get eventName(): string;
}
```

---

## Creating Events

```typescript
// src/domain/{module}/events/order-created.event.ts
interface OrderCreatedPayload {
  orderId: string;
  userId: string;
  totalAmount: number;
}

export class OrderCreatedEvent extends DomainEvent<OrderCreatedPayload> {
  get eventName(): string {
    return "order.created";
  }

  public static create(payload: OrderCreatedPayload): OrderCreatedEvent {
    return new OrderCreatedEvent(payload);
  }
}
```

---

## Entity with Events

```typescript
// src/core/entities/entity-with-events.ts
export abstract class EntityWithEvents<T> extends Entity<T> {
  private _domainEvents: DomainEvent[] = [];

  get domainEvents(): DomainEvent[] {
    return this._domainEvents;
  }

  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  public hasDomainEvents(): boolean {
    return this._domainEvents.length > 0;
  }
}
```

---

## Usage Flow

1. Entity extends `EntityWithEvents<Props>`
2. In entity methods, call `addDomainEvent()`
3. Repository dispatches events after persistence
4. Event handlers process events asynchronously
5. `clearDomainEvents()` after dispatch

---

## Event Handler

```typescript
// src/application/{module}/event-handlers/{entity}-event.handlers.ts
@Injectable()
export class OrderEventHandlers {
  constructor(private readonly eventDispatcher: DomainEventDispatcher) {
    this.registerHandlers();
  }

  private registerHandlers(): void {
    this.eventDispatcher.register<OrderCreatedEvent>(
      "order.created",
      this.handleOrderCreated.bind(this),
    );
  }

  private async handleOrderCreated(event: OrderCreatedEvent): Promise<void> {
    // Send email, notify warehouse, etc.
  }
}
```

---

## See Also

- @doc/patterns/entity-pattern - Entities with events
- @doc/patterns/repository-pattern - Dispatching events
