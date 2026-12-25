# HydroTracker

Cross-platform hydration application using a pnpm monorepo.

## Development

- Node.js: 22.x
- Package manager: pnpm 10.34.3
- Install: pnpm install --frozen-lockfile
- Development: pnpm dev
- Type checking: pnpm typecheck
- Production build: pnpm build
- Production preview: pnpm preview

## Architecture

- apps/web: React, Vite and Tailwind CSS web application
- apps/mobile: Reserved for Expo and React Native
- packages: Future shared application logic and types
- supabase: Backend functions and future database migrations
- legacy: Archived SwiftUI and Figma prototype code

Web production output: apps/web/dist

Legacy Figma configuration is retained for reference only.
The original Figma export and deployment workflow is no
longer the supported application build workflow.

## Project Guidelines

Follow the instructions in guidelines/Guidelines.md
unless the user requests otherwise.
