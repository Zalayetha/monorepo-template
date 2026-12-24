# 001: Authenticated Dashboard & User Directory

- **Status:** `shipped`
- **Date:** 2026-01-15
- **Owner:** Product & Engineering

> **Example Product Spec:** Use this file as a reference for filling out [`000-template.md`](./000-template.md). Replace or remove it when starting your own project.

---

## Product Decision

### Problem Statement

New projects built from this monorepo template need a working authenticated dashboard shell—sign-up, sign-in, sidebar navigation, user directory, and profile view—so teams can start building domain features immediately instead of wiring boilerplate.

### Goals

- Provide email/password registration, sign-in, and sign-out backed by PostgreSQL.
- Deliver a responsive collapsible sidebar layout (`Dashboard`, `User Management`) with a user footer menu (`Profile`, `Log out`).
- Display real registered accounts on the User Management page via a protected API endpoint.

### Non-Goals

- Role-based access control (RBAC), user creation/deletion modals, and password reset emails are out of scope for the initial template scaffold.
- Social OAuth providers (Google, GitHub) are deferred to project-specific setup.

### User Flows & Requirements

1. **Authentication:** As a visitor, I can register with name, email, and password (or sign in) so that I can access the dashboard.
   - Acceptance criteria:
     - [x] Unauthenticated visits to `/`, `/users`, or `/profile` redirect to `/login`.
     - [x] Unauthenticated API calls to `GET /users` return HTTP `401`.
     - [x] Signing out clears the session and redirects to `/login`.
2. **Navigation & Directory:** As a signed-in user, I can switch between Dashboard and User Management in the sidebar, and open Profile or Log out from the sidebar footer.
   - Acceptance criteria:
     - [x] Sidebar collapses to icon mode with tooltips on desktop and opens as a sheet on mobile.
     - [x] User Management renders real accounts from `GET /users` with client-side search filtering.

### Metrics / Success Criteria

- End-to-end Playwright test (`e2e/example.spec.ts`) passes in CI covering registration, protected API check, page navigation, and sign-out.

---

## Notes

### Technical Considerations

- Auth & DB architecture is documented in [`ADR-0001`](../decision/0001-example-better-auth-and-drizzle.md).
- UI primitives (`sidebar`, `table`, `dropdown-menu`, `breadcrumb`, `avatar`, `badge`, `card`, `input`, `button`) are sourced strictly from `@repo/ui` (`packages/ui`).

### Open Questions

- [ ] Add RBAC (`roles` + `user_roles`) and full user CRUD in a future iteration if needed by downstream projects.

### References

- [shadcn/ui Sidebar (`sidebar-07`)](https://ui.shadcn.com/docs/components/sidebar)
