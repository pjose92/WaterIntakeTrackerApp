# HydroTracker

HydroTracker is a cross-platform hydration tracking application
being developed for web, iOS, and Android.

Originally created as a Figma prototype, HydroTracker is
transitioning into a production-ready application.

## Development status

HydroTracker v1.0 is under active development.

## Version 1.0 features

- Account registration and login
- Custom daily hydration goals
- Quick-add water tracking
- Full history and interactive charts
- Reminders and notification schedules
- Cross-device synchronization
- Offline water logging
- Data export and account deletion

## Technology stack

| Layer | Technology |
| --- | --- |
| Web | React, TypeScript, Vite |
| Styling | Tailwind CSS, Radix UI |
| Mobile (planned) | Expo, React Native |
| Backend | Supabase |
| Database (planned) | PostgreSQL |
| Package management | pnpm workspaces |
| Unit testing | Vitest, Testing Library |
| Browser testing | Playwright |
| CI | GitHub Actions |

## Repository structure

    apps/
      web/       React web application
      mobile/    Reserved for mobile development
    packages/    Planned shared TypeScript packages
    supabase/    Backend functions and future migrations
    legacy/      Archived Figma and SwiftUI prototypes
    docs/        Engineering documentation

## Prerequisites

- Git
- Node.js 22.x
- pnpm 10.34.3
- nvm (recommended)

## Local development

    git clone https://github.com/pjose92/WaterIntakeTrackerApp.git
    cd WaterIntakeTrackerApp

    nvm install
    nvm use

    npm install -g pnpm@10.34.3
    pnpm install --frozen-lockfile

Configure your local environment:

    cp -n apps/web/.env.example apps/web/.env.local

Replace the placeholder values with your development Supabase
project URL and public anonymous key. Do not commit .env.local.

Start the development server:

    pnpm dev

Open http://127.0.0.1:8443.

The web application uses environment-based Supabase configuration.
Do not use real customer data during development.

## Production build

    pnpm build
    pnpm preview

Web build output: apps/web/dist

## Quality checks

    pnpm format:check
    pnpm lint
    pnpm typecheck
    pnpm test
    pnpm build
    pnpm audit

## End-to-end testing

    pnpm --filter @hydrotracker/web exec playwright install chromium
    pnpm test:e2e

## Continuous integration

GitHub Actions runs automated quality checks on pull requests
targeting main and on pushes to main.

## Project management

- [Engineering backlog](https://github.com/pjose92/WaterIntakeTrackerApp/issues)
- [Release milestones](https://github.com/pjose92/WaterIntakeTrackerApp/milestones)
- [CI workflows](https://github.com/pjose92/WaterIntakeTrackerApp/actions)

## Engineering documentation

- [Architecture](docs/architecture.md)
- [Environment configuration](docs/environments.md)
- [Contribution guidelines](CONTRIBUTING.md)
