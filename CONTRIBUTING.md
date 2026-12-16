# Contributing

Thanks for helping. By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Contributions are accepted under the [MIT licence](LICENSE).

## Reporting a problem

Open an issue with the smallest room that shows it. **Never attach or paste material from a real data room.** Replace names, figures and file names with invented ones.

Report security problems privately, as described in [SECURITY.md](SECURITY.md).

The linter follows the [VDR.md specification](https://vdrmd.org/spec). If it enforces the specification correctly but the requirement itself seems wrong, say so in the issue.

## Making a change

You need Node 20 or later.

```
npm install
npm test
```

Dependencies must have been published for at least 72 hours before they are installed. `.npmrc` enforces this, but only with npm 11.10 or later, so use that when you add or update one.

For anything larger than a small fix, open an issue first so the approach can be agreed.

- **Rules** live in `src/rules/`, one file per rule. Each needs a room in `fixtures/fail/<rule>/` that triggers that rule and no other.
- **Heuristic rules** also need a room in `fixtures/pass/<rule>/` with text near the boundary that must not trigger them. Prefer missing a problem to raising a false alarm. Word lists live in `data/`.
- **Snapshots:** run `npm run snapshots` after changing a message or a fixture, and review the diff.
- **README rule table:** it is generated. Run `npm run readme` after changing rule metadata.
- **Decisions:** where the specification leaves room, record the choice in [DECISIONS.md](DECISIONS.md).
- **JSON output** has a stable schema. Do not change it without discussing it first.
- **Network:** the linter never uses it, at runtime or in tests.

Add user-visible changes to [CHANGELOG.md](CHANGELOG.md) under Unreleased.
