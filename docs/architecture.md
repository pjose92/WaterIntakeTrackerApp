# HydroTracker Architecture

## Objective

Deliver a maintainable hydration tracking application across
web, iOS, and Android using shared business logic and a secure
backend.

## Architecture decisions

### Monorepo

Use pnpm workspaces to manage applications and shared packages
within a single repository and dependency lockfile.

### Web application

Retain React, TypeScript, Vite, and Tailwind CSS as the
foundation for web development.

The production web build no longer requires the Figma build
configuration.

### Mobile application

Expo and React Native are the planned mobile technologies.

The apps/mobile directory is reserved for Epic #6.

The archived SwiftUI prototype is retained for reference and
is not a production mobile application.

### Shared packages

The following packages are planned for implementation:

| Package | Responsibility |
| --- | --- |
| packages/types | Domain models and data contracts |
| packages/core | Platform-independent business logic |
| packages/api | Shared backend integration |
| packages/config | Shared tooling configuration |

Applications may depend on shared packages.

Shared packages must not depend on application implementations.

Core business logic must not depend on browser APIs, React DOM,
React Native, or platform-specific storage implementations.

Platform-specific storage and notifications must be implemented
through adapters.

### Dependency and build order

1. Shared configuration and domain types
2. Core business logic
3. Shared API integration
4. Web and mobile applications

## Target system architecture

Web and mobile applications will communicate with a shared
Supabase backend.

The production backend will provide:

- Authentication
- PostgreSQL persistence
- Row-level security
- Validated data operations
- Cross-device synchronization
- Data export and account deletion

Production backend capabilities will be implemented and
verified in downstream epics.

## Data design principles

- Store water quantities using canonical integer milliliters.
- Store timestamps in UTC with associated timezone information.
- Use stable identifiers for hydration records.
- Support idempotent operations for offline synchronization.
- Enforce user ownership at the database level.
- Never rely on client-side authorization alone.

## Existing technical debt

- Migrate prototype key-value storage to PostgreSQL.
- Move embedded Supabase configuration to environment variables.
- Decompose the dashboard into maintainable components.
- Resolve existing ESLint warnings.
- Optimize the web JavaScript bundle.
- Implement production authentication and security policies.
- Implement offline synchronization.
- Develop production mobile applications.
- Provision staging and production environments.

## Legacy code

The legacy directory preserves the original Figma build
configuration and SwiftUI reference implementations.

Legacy code is excluded from the supported production web build.
