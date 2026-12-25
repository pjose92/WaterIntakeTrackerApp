# Shared Packages

Planned workspace packages:

- core: Platform-independent hydration business logic.
- types: Shared domain types and data contracts.
- api: Shared backend integration.
- config: Shared TypeScript and tooling configuration.

Applications may depend on shared packages.
Shared packages must not depend on application implementations.
