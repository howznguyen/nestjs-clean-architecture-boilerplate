---
title: Pagination and Filtering
createdAt: '2026-01-16T07:05:30.351Z'
updatedAt: '2026-01-16T07:18:02.338Z'
description: API query parameters and filter operators
tags:
  - guides
  - api
  - pagination
---
# Pagination and Filtering API

> API query parameters for lists

**Related**: @doc/patterns/controller-pattern, @doc/patterns/repository-pattern

---

## Query Parameters

| Parameter | Type | Default | Max | Description |
|-----------|------|---------|-----|-------------|
| `limit` | number | 10 | 50 | Items per page |
| `offset` | number | 0 | - | Items to skip |
| `sort` | string | - | - | Fields, `-` prefix for desc |
| `filter` | JSON | - | - | Filter conditions |

---

## Pagination

Formula: `offset = (pageNumber - 1) * limit`

| Page | Query |
|------|-------|
| Page 1 | `?limit=10&offset=0` |
| Page 2 | `?limit=10&offset=10` |
| Page 3 | `?limit=10&offset=20` |

---

## Sorting

```
# Ascending
?sort=fieldName

# Descending
?sort=-fieldName

# Multiple
?sort=-createdAt,fullName
```

---

## Filter Operators

| Operator | Description | Example |
|----------|-------------|---------|
| (none) | Equals | `{"status": "active"}` |
| `eq` | Equals | `{"status": {"eq": "active"}}` |
| `ne` | Not equals | `{"status": {"ne": "archived"}}` |
| `gt` | Greater than | `{"age": {"gt": 18}}` |
| `gte` | Greater or equal | `{"age": {"gte": 18}}` |
| `lt` | Less than | `{"price": {"lt": 100}}` |
| `lte` | Less or equal | `{"price": {"lte": 100}}` |
| `like` | Contains | `{"name": {"like": "john"}}` |
| `ilike` | Contains (case-insensitive) | `{"email": {"ilike": "gmail"}}` |
| `in` | In array | `{"status": {"in": ["active", "pending"]}}` |
| `not_in` | Not in array | `{"role": {"not_in": ["guest"]}}` |
| `between` | Range | `{"age": {"between": [18, 65]}}` |

---

## Date Filtering

Use ISO 8601: `YYYY-MM-DDTHH:mm:ss.sssZ`

```
# Exact
{"createdAt": "2025-01-15T00:00:00.000Z"}

# Range
{"createdAt": {"between": ["2025-01-01T00:00:00.000Z", "2025-12-31T23:59:59.999Z"]}}
```

---

## Response Format

```json
{
  "success": true,
  "message": "Items retrieved",
  "data": [...],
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

- @doc/patterns/controller-pattern - Using in endpoints
- @doc/patterns/repository-pattern - Implementing in repos
