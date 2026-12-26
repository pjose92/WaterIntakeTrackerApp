# Contributing to HydroTracker

## Branching strategy

The main branch is the primary integration branch.

Create focused branches for individual changes:

- feature/ for new functionality
- fix/ for bug fixes
- chore/ for maintenance
- refactor/ for structural improvements
- docs/ for documentation
- ci/ for continuous integration

## Development workflow

1. Select a GitHub issue.
2. Pull the latest main branch.
3. Create a focused development branch.
4. Implement the change.
5. Add or update relevant tests.
6. Run the local quality checks.
7. Open a pull request referencing the issue.
8. Verify GitHub Actions results.
9. Review the changes before merging.

## Commit conventions

Use descriptive conventional commit messages.

Examples:

    feat: implement hydration goals
    fix: correct daily hydration totals
    refactor: extract hydration business logic
    test: cover authentication errors
    docs: update architecture documentation
    ci: configure automated quality checks

## Quality standards

Before opening a pull request, run:

    pnpm format:check
    pnpm lint
    pnpm typecheck
    pnpm test
    pnpm test:e2e
    pnpm build
    pnpm audit

The formatter currently covers test and tooling files.

Existing ESLint warnings are tracked as technical debt.
Avoid introducing additional warnings.

## Pull request requirements

- Clear description of the change.
- Reference to the relevant GitHub issue.
- Passing automated quality checks.
- Relevant test coverage.
- Documentation updates where applicable.
- No secrets or unrelated changes.

## Security requirements

- Never commit private credentials.
- Never bypass authentication or authorization controls.
- Validate user input on the backend.
- Follow least-privilege access principles.
- Review dependency vulnerabilities.

## Definition of done

A feature is complete when:

- Its acceptance criteria are satisfied.
- Relevant automated tests pass.
- Security implications have been reviewed.
- Documentation is updated.
- Continuous integration passes.
- Code review is complete.

Do not close an epic while required acceptance criteria remain
unresolved.
