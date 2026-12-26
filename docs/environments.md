# Environment Configuration

## Environment strategy

| Environment | Purpose |
| --- | --- |
| Local | Developer implementation and testing |
| CI | Automated quality checks |
| Staging | Integration testing and release validation |
| Production | Live customer-facing applications |

Staging and production will use separate Supabase projects,
databases, credentials, and deployment configurations.

These environments have not yet been provisioned or verified.

## Planned web environment variables

| Variable | Purpose |
| --- | --- |
| VITE_SUPABASE_URL | Supabase project URL |
| VITE_SUPABASE_ANON_KEY | Client-safe public anonymous key |

The example file at apps/web/.env.example contains placeholders.

After environment-based configuration is implemented, local
configuration values will be stored in apps/web/.env.local.

## Current implementation

The existing prototype uses generated Supabase configuration
located at:

    apps/web/src/app/utils/supabase/info.tsx

The example environment file defines the proposed configuration
contract and is not yet consumed by the application.

Environment-based configuration must be implemented before
engineering foundation sign-off.

## Security requirements

- Never commit real secrets or local environment files.
- Never expose service-role keys or database passwords to clients.
- All VITE-prefixed variables are publicly accessible in the
  browser bundle.
- Public anonymous keys do not replace database access controls.
- Enforce user ownership through row-level security.
- Store deployment secrets in approved secret stores.
- Never use production customer data in automated tests.

## Automated testing

Unit tests mock the Supabase authentication client.

Current Playwright smoke tests block external browser requests
and do not require production Supabase credentials.

Integration tests against an isolated backend will be introduced
during the secure backend milestone.

## Deployment targets

| Platform | Planned delivery |
| --- | --- |
| Web | Production web hosting |
| iOS | TestFlight and Apple App Store |
| Android | Google Play testing and production release |

Deployment infrastructure will be configured during downstream
epics.
