# Documentation Guide

This directory stores architectural decisions and product specifications for the monorepo.

## Directory Layout

```text
docs/
├── decision/
│   ├── 0000-template.md                      # ADR template (copy for new decisions)
│   ├── 0001-example-better-auth-and-drizzle.md # Example ADR
│   └── xxxx-short-title.md                   # Numbered Architecture Decision Records
├── product/
│   ├── 000-template.md                       # Product spec template (copy for new specs)
│   ├── 001-example-user-management.md        # Example Product Decision & Spec
│   └── xxx-short-title.md                    # Numbered Product Decisions & Specs
└── README.md
```

---

## Architecture Decision Records (ADRs)

**Location:** `docs/decision/`  
**Naming:** `xxxx-meaningful-name.md` (e.g., `0001-database-choice.md`)  
**Template:** Copy [`0000-template.md`](./decision/0000-template.md) (see [`0001-example-better-auth-and-drizzle.md`](./decision/0001-example-better-auth-and-drizzle.md) for a filled-in example).

### When to write an ADR

- Choosing or replacing core libraries, frameworks, or infrastructure.
- Introducing cross-cutting patterns (auth, data access, caching, deployment).
- Making a trade-off future contributors will ask _"why did we do it this way?"_ about.

### Statuses

| Status       | Meaning                                                           |
| :----------- | :---------------------------------------------------------------- |
| `proposed`   | Under discussion; not yet approved or implemented.                |
| `accepted`   | Agreed upon and active in the codebase.                           |
| `superseded` | Replaced by a newer ADR (link to the replacement).                |
| `deprecated` | No longer recommended or phased out without a direct replacement. |

---

## Product Decisions & Specs

**Location:** `docs/product/`  
**Naming:** `xxx-meaningful-name.md` (e.g., `001-user-management.md`)  
**Template:** Copy [`000-template.md`](./product/000-template.md) (see [`001-example-user-management.md`](./product/001-example-user-management.md) for a filled-in example).

### Structure

1. **Product Decision** — Problem statement, goals, non-goals, user flows, acceptance criteria, and success metrics.
2. **Notes** — Technical considerations, links to ADRs, open questions, and references.
