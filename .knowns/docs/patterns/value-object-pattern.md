---
title: Value Object Pattern
createdAt: '2026-01-16T07:05:05.512Z'
updatedAt: '2026-01-16T07:14:05.587Z'
description: Immutable value types with validation
tags:
  - patterns
  - domain
  - value-object
---
# Value Object Pattern

> Immutable value types in `src/core/value-objects/`

**Related**: @doc/patterns/entity-pattern

---

## Base Value Object

```typescript
// src/core/value-objects/value-object.ts
export abstract class ValueObject<T> {
  protected readonly props: Readonly<T>;

  constructor(props: T) {
    this.props = Object.freeze(props);
  }

  public equals(vo?: ValueObject<T>): boolean {
    if (!vo) return false;
    return JSON.stringify(this.props) === JSON.stringify(vo.props);
  }

  public toPlain(): T | Record<string, unknown> {
    return this.props;
  }
}
```

---

## Email Value Object

```typescript
interface EmailProps { value: string; }

export class Email extends ValueObject<EmailProps> {
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  get value(): string { return this.props.value; }

  public toPlain(): string { return this.value; }

  public static isValid(email: string): boolean {
    return typeof email === "string" && this.EMAIL_REGEX.test(email);
  }

  public static create(email: string): Email {
    if (!this.isValid(email)) {
      throw new Error("Invalid email format");
    }
    return new Email({ value: email.toLowerCase() });
  }
}
```

---

## Money Value Object

```typescript
interface MoneyProps { amount: number; currency: string; }

export class Money extends ValueObject<MoneyProps> {
  get amount(): number { return this.props.amount; }
  get currency(): string { return this.props.currency; }

  public add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error("Cannot add different currencies");
    }
    return Money.create(this.amount + other.amount, this.currency);
  }

  public static create(amount: number, currency = "USD"): Money {
    if (amount < 0) throw new Error("Amount cannot be negative");
    return new Money({ amount: Math.round(amount * 100) / 100, currency });
  }
}
```

---

## Key Principles

| Principle | Description |
|-----------|-------------|
| **Immutable** | Props are frozen |
| **Factory method** | `create()` with validation |
| **Static validation** | `isValid()` for checking |
| **Equality by value** | `equals()` compares props |

---

## See Also

- @doc/patterns/entity-pattern - Using value objects in entities
