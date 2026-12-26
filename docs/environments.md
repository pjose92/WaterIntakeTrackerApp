# Environment Configuration

## Environment strategy

| Environment | Purpose |
| --- | --- |
| Local | Developer implementation and testing |
| CI | Automated quality checks with dummy configuration |
| Staging | Integration testing and release validation |
| Production | Live customer-facing applications |

Staging and production will use separate Supabase projects,
databases, and deployment configurations.

Staging and production infrastructure will be provisioned
during downstream epics.

## Web environment variables

| Variable | Purpose |
| --- | --- |
| VITE_SUPABASE_URL | Supabase project URL |
| VITE_SUPABASE_ANON_KEY | Client-safe public anonymous key |

## Local setup

From the repository root:

    cp -n apps/web/.env.example apps/web/.env.local

Replace the placeholder values with the appropriate development
Supabase configuration.

The application requires both environment variables at runtime.
Missing configuration causes an explicit startup error.

Vite embeds these public values into the web application at build
time. Rebuild the application when changing deployment environments.

The configuration is centralized in:

    apps/web/src/app/utils/supabase/info.tsx

## Security requirements

- Never commit secrets or local environment files.
- Never expose service-role keys or database passwords to clients.
- All VITE-prefixed variables are publicly accessible.
- Public anonymous keys do not replace database access controls.
- Enforce data ownership through database row-level security.
- Store deployment secrets in approved secret stores.
- Never use production customer data in automated tests.

## Automated testing

Unit tests mock the authentication client and test environment
configuration independently.

Playwright and GitHub Actions use dummy Supabase configuration
with a non-resolving test domain.

Browser smoke tests block external network requests.

CI builds are validation artifacts, not production deployment
artifacts.

Backend integration tests against an isolated Supabase project
will be introduced during the secure backend milestone.

## Deployment targets

| Platform | Planned delivery |
| --- | --- |
| Web | Production web hosting |
| iOS | TestFlight and Apple App Store |
| Android | Google Play testing and production release |

Deployment infrastructure remains pending.
