# @vdrmd/lint

Checks a data room against the [VDR.md specification](https://vdrmd.org/spec) (Working Draft `2026-09-draft`).

> **Beta.** General availability is coming soon. Expect rough edges and output wording that changes between releases until then. The JSON output schema is stable.

Every finding carries a rule id, a level and the requirement numbers it enforces. Errors are violations of MUST and MUST NOT requirements, meaning the room does not conform. Warnings are violations of SHOULD requirements, or the output of heuristic checks, meaning something is probably unwise.

## Usage

```
npx @vdrmd/lint <path> [options]
```

`<path>` is a room root folder or a single VDR.md file.

- **Folder:** the folder is the room root. Every `VDR.md` and translation (`VDR.de-DE.md`, `VDR.en_GB.md`, and so on) beneath it is linted.
- **Single file:** the whole room is loaded, because most rules are room-wide, but only that file's findings are reported. The room root comes from `--root`, then from the file's `Canonical` header, then by walking up from the file's folder while the parent folder contains a `VDR.md`.

| Option | Purpose |
|---|---|
| `--root <dir>` | Set the room root explicitly. |
| `--format text\|json` | Output format. Default `text`. |
| `--tiers <file>` | A JSON map of path globs to access tiers for source documents, used by `tier-refs`. Without it, only references between VDR.md files are tier-checked, and one info line says so. |
| `--today <YYYY-MM-DD>` | Today's date for the `expired` rule. Defaults to the local date. |
| `--no-heuristics` | Skip every heuristic rule. |
| `--quiet` | Print errors only. |

There is no config file in beta. The linter never touches the network, and it never fetches the `Spec` URI.

A `--tiers` file looks like this. `**` matches across folders, `*` and `?` within one name, and where several globs match a path the highest tier applies:

```json
{
  "4 - Restricted/**": 2,
  "1 - Finances/1.3 - *": 2
}
```

### Exit codes

| Code | Meaning |
|---|---|
| `0` | No errors. Warnings are allowed. |
| `1` | One or more errors. |
| `2` | Usage error, no room root found, or the room could not be read. |

### Text output

```
@vdrmd/lint 0.1.0 (beta) · spec 2026-09-draft · 3 files

VDR.md                  tier 1 · 12 refs · 1 figure · 2 definitions
1 - Finances/VDR.md     tier 1 · 6 refs · 2 figures · 3 definitions
  14:1  warning  figure-units  Figure 1.1 title and data state no period (R8.6)

4 - Restricted/VDR.md   tier 2 · 3 refs · 1 figure · 0 definitions

info  tier-refs: source-document tiers not checked; pass --tiers <file> to check them

1 problem: 0 errors, 1 warning
```

Every linted file gets a summary line, so a passing run shows what was checked. A position of `-` means the finding is about the file or the room rather than a line in it.

### JSON output

```json
{
  "version": "0.1.0",
  "spec": "https://vdrmd.org/v/2026-09-draft",
  "files": ["VDR.md", "1 - Finances/VDR.md"],
  "findings": [
    {"file": "1 - Finances/VDR.md", "line": 14, "column": 1, "level": "warning",
     "rule": "figure-units", "requirements": ["R8.6"], "message": "..."}
  ],
  "totals": {"errors": 0, "warnings": 1}
}
```

Paths are relative to the room root and use `/`. Findings are sorted by file, line, column and rule id, so output is identical across runs. `line` and `column` are 1-based; both are `0` when a finding concerns a whole file or the room (a missing root file, a misnamed file).

## Rules

All 35 rules in Appendix C of the specification. Heuristic rules always report warnings, whatever the level of the requirement they check (§13), and are tuned to miss a problem rather than raise a false alarm. Their word lists live in [`data/`](data), one file per rule.

<!-- rules:start -->
| Rule | Level | Heuristic | Checks | Requirements |
|---|---|---|---|---|
| `root-file` | error |  | A root file exists. | R2.1 |
| `file-name` | error |  | File is named VDR.md or a valid locale variant; one per folder per locale. | R2.2, R2.3, R2.14 |
| `translation` | error |  | A translation declares a Content-Language that matches the locale in its file name. | R2.15 |
| `encoding` | error |  | UTF-8, no byte order mark. | R2.4 |
| `file-size` | warning |  | File is 100 KB or smaller. | R2.7 |
| `header-block` | error |  | Header block present and well formed, with Spec and Title; no duplicate single-value fields; dates are YYYY-MM-DD; no X- field names; Access-Tier is a positive integer; Content-Language is a BCP 47 tag. | R3.1, R3.2, R3.4, R3.5, R3.6, R3.7, R10.1 |
| `spec-uri` | error |  | Spec is a published version URI, written exactly as published. | R12.1 |
| `header-recommended` | warning |  | Recommended fields present. | R3.4 |
| `expired` | warning |  | Expires is in the future. | R3.8 |
| `single-h1` | error |  | Exactly one level-1 heading, after the header block. | R4.1 |
| `h1-form` | error |  | The root file's level-1 heading is a legal name that appears in its Title; a nested file's is <Area> - <Legal name> with the root file's legal name. | R4.5, R4.8 |
| `heading-levels` | error |  | No skipped heading levels. | R4.3 |
| `root-sections` | error |  | Root file has a Contents section. | R4.6 |
| `context` | error |  | Context contains the company's legal name. | R4.2 |
| `context-conventions` | warning | yes | where the file has monetary or fiscal-period figures, the context states the currency and what a fiscal year label means. | R4.2 |
| `nested-context` | error |  | The context of a nested file references the root file. | R4.9 |
| `nested-listed` | error |  | Every nested file at tier ≤ root tier is listed in Contents. | R4.6 |
| `relative-dates` | warning | yes | no relative time expressions. | R5.1 |
| `refs-resolve` | error |  | Every path and index reference resolves inside the room root; every anchor matches a heading. | R6.3, R6.4, R6.5, R6.7 |
| `index-ambiguous` | error |  | Each index reference matches exactly one folder or document. | R6.5 |
| `external-urls` | warning | yes | no links outside the data room, which may stand in for source documents. | R6.9 |
| `source-lines` | error |  | Source lines follow the grammar and reference source documents, not VDR.md files. | R7.1, R7.4 |
| `sources-present` | warning | yes | sections carrying claims have a source line. | R7.2 |
| `figure-format` | error |  | Figure heading, source line and one parseable yaml/json/csv block. | R8.1, R8.3, R8.4, R8.5 |
| `figure-ids` | error |  | Figure ids unique across the room. | R8.2 |
| `figure-units` | warning | yes | the figure title or data states a unit or currency and a period. | R8.6 |
| `term-format` | error |  | Each definition is a link reference definition with a title, placed at the foot of the file, after any Changelog. | R9.2, R9.3, R12.2 |
| `term-resolve` | error |  | Every definition destination resolves to a file in the data room. | R9.4 |
| `term-defined` | warning | yes | bracketed text in prose that looks like a term shortcut has a definition. Ordinary bracketed text such as [sic] is indistinguishable. | R9.5 |
| `term-expected` | warning | yes | metrics that need settling (ARR, net revenue retention, gross revenue retention, adjusted EBITDA, bookings, churn) are defined where used. | R9.1 |
| `term-conflict` | error |  | No term defined differently in two files. | R9.6 |
| `tier-refs` | error |  | No reference or definition points to a file above the referencing file's tier. Checked between VDR.md files from their Access-Tier; for source documents, only where the linter is told their tiers. | R9.7, R10.4 |
| `instructions-placement` | warning | yes | no instructions, requests or suggestions addressed to the reader in the body. | R11.1, R11.2 |
| `instructions-scope` | warning | yes | Instructions field addresses only how to consume the material. | R11.3 |
| `hidden-content` | error |  | No HTML comments and no characters of Unicode general category Cf, other than the direction marks U+200E and U+200F. | R11.4 |
<!-- rules:end -->

R11.5 and R11.7 cannot be checked by software and are not attempted.

## Development

```
npm install
npm test            # builds, then runs unit, fixture and CLI tests
npx . fixtures/golden --today 2026-09-26
npm run snapshots   # regenerate fixtures/fail/*/expected.json, then review the diff
npm run readme      # regenerate the rule table above from rule metadata
```

- `fixtures/golden/` is a complete fictional data room that must lint with zero errors and zero warnings.
- `fixtures/fail/<rule>/` is the smallest room that triggers that rule and no other, with an `expected.json` snapshot.
- `fixtures/pass/<rule>/` holds text near a heuristic rule's boundary that must not trigger it.
- `fixtures/spec/appendix-b/` is the specification's minimal conforming root file, with stubs for what it references.

[`DECISIONS.md`](DECISIONS.md) records the choices made where the specification leaves room. [`SPEC-ISSUES.md`](SPEC-ISSUES.md) lists places where the specification was wrong or ambiguous, and how each was settled.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems as described in [SECURITY.md](SECURITY.md), not in a public issue.

## Licence

MIT
