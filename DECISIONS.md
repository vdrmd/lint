# Decisions

Choices made where the specification (`2026-09-draft`) or the implementation brief left room. Where an entry links to [SPEC-ISSUES.md](SPEC-ISSUES.md), the behavior follows the resolution settled there, which is waiting to be written into the specification. The other entries are the simplest deterministic behavior that fits the text.

## Room model

1. **Root-scope files.** The root VDR.md and its translations in the room root follow the root-file rules: `h1-form` (the H1 is the legal name and appears in the Title), `root-sections` and `nested-listed`. Translations get this treatment because they cover the same scope (R2.15). See SPEC-ISSUES 2.
2. **Legal name** is the text of the root VDR.md's first level-1 heading, without Markdown syntax. If the root file or its H1 is missing, rules that compare against the legal name (`h1-form`, `context`) are skipped rather than stacking findings on top of `root-file` or `single-h1`.
3. **Nested files that must be listed** (`nested-listed`) are nested files named exactly `VDR.md`, with a valid Access-Tier at or below the listing file's tier. Translations sit beside the file they translate, so they are not listed separately. A file counts as listed when a path or index reference in the `## Contents` section resolves to it. The section runs from `## Contents` to the next level-1 or level-2 heading. An anchor on the reference is fine. A reference to the file's folder does not count. See SPEC-ISSUES 14.
4. **Reserved section names** (`Contents`, `Changelog`, `Restricted material`) are matched exactly and in English, in translations too. See SPEC-ISSUES 2.
5. **Misnamed files.** Names that look like VDR.md but do not match `file-name-vdr` with exact case (`vdr.md`, `Vdr.md`, `VDR.MD`) are reported by `file-name` only. They are not VDR.md files (R2.3), so no other rule lints them. See SPEC-ISSUES 9.
6. **CIM.md is not part of the format.** It is an ordinary source document wherever it appears. The CIM companion (R2.10 to R2.12) is to be removed from the specification. See SPEC-ISSUES 1.
7. **One file per folder per locale** (R2.2). A suffixed file's locale is its suffix. An unsuffixed file's locale is its Content-Language, or en-US when that field is absent. Locales compare case-insensitively, with `_` treated as `-`. See SPEC-ISSUES 5.
8. **Scanning** skips dot-files and dot-folders, which are operating-system clutter such as `.DS_Store`. It also skips symbolic links, because following them could leave the room (R6.3). Names are compared exactly as the file system reports them.

## Encoding and header

9. A **byte order mark** is removed before parsing, so only `encoding` reports it; `hidden-content` never sees it. **Invalid UTF-8** is decoded with replacement characters, and the file is still linted.
10. **Header syntax** follows Appendix A. A delimiter line is `---`, optionally followed by trailing whitespace (SPEC-ISSUES 18). The blank line after the block may contain whitespace. Trailing whitespace is not part of a value (SPEC-ISSUES 17). Continuation lines are indented with spaces; a tab-indented line is not a continuation. A blank line inside the block is an error. A continuation is trimmed and joined with a single space. A final line break ends the last line; it does not create an empty one.
11. **Access-Tier** must be written canonically: `^[1-9][0-9]*$`, so `01` is rejected. When it is invalid, the file's tier counts as unknown and tier comparisons skip it.
12. **An empty Spec or Title** counts as missing (R3.4).
13. **R3.3** (Hyphenated-Title-Case field names) is not checked, and `header-block` no longer cites it. See SPEC-ISSUES 20.
14. **Content-Language** that is not a well-formed BCP 47 tag is a `header-block` error. A well-formed tag that disagrees with a translation's file-name locale is a `translation` error. The check is syntax only; there is no registry lookup.
15. **References in the header.** Every header field value is scanned for references, since Governed-By may contain one. They count for `refs-resolve` and `tier-refs`. They do not count toward `nested-context` or Contents.
16. **Spec URI** is compared under R12.4 against a list bundled in `src/version.ts`, which today holds only `https://vdrmd.org/v/2026-09-draft`. It is never fetched.
17. **`header-recommended`** reports one warning per file, listing every missing field.
18. **`expired`**: the Expires date itself is still valid, and the rule warns only when today is later. Without `--today`, today is the local date.

## References

19. **Where references are read.** Only from CommonMark text nodes (R6.1): never from code spans, code blocks, HTML or link destinations. The boundary is checked in the Markdown source: the character before the `@` in the file must be whitespace or `(`, or the `@` must start a line. So `**Finances**@1`, `*@1*` and the escaped `\@1` are not references. See SPEC-ISSUES 13.
20. **`#` always starts an anchor.** It is not a file-name character, so `@"a#b"` is file `a` with anchor `b`. A second `#`, an empty anchor, or a `#` with no path before it make the reference malformed. An index reference's file name may not contain `#`. A file whose name contains `#` cannot be referenced. See SPEC-ISSUES 7.
21. **Path grammar.** Empty segments (`a//b`, a trailing `/`, a bare `/`) and unterminated quotes make a reference malformed. Malformed references are `refs-resolve` errors. A folder is referenced without a trailing slash.
22. **Index reference with a file name** (`@4.2 "name"`). The file name narrows the candidates, and the reference is ambiguous only if more than one entry has both that index and that name. See SPEC-ISSUES 6.
23. **Anchors** are allowed only on references to VDR.md files (R6.7); a source document is pointed into with a locator instead (R6.8). An anchor must equal a heading slug of the target. The slug algorithm normalizes to NFC, lowercases with `String.prototype.toLowerCase`, reads line breaks as spaces, and keeps `\p{L}`, ASCII digits, spaces and hyphens. Duplicates are numbered `-1`, `-2`. The anchor is NFC-normalized before comparison. See SPEC-ISSUES 10.

## Sources and figures

24. **Source lines.** A source line is a paragraph whose rendered text begins with `Source:`. Soft line breaks inside it are read as a single space. A locator never contains `;`, even inside quotes, so the first `;` always ends it, and `; ` separates sources. A source that is a folder is allowed; a source that resolves to a VDR-like file is an R7.4 error. An unresolved source is reported by `refs-resolve` only. See SPEC-ISSUES 8 and 12.
25. **Figure headings.** A figure is any heading whose text starts with `Figure` followed by a digit or `:`. So `### Figures` or `### Figure legend` are ordinary headings, but `### Figure: x` is a malformed figure.
26. **R8.3.** The first block after the figure heading must be its source line; blank lines between them are allowed. See SPEC-ISSUES 11.
27. **Figure blocks.** The info string must be exactly `yaml`, `json` or `csv`, with no extra words, so `yml` is rejected. A second code block directly after the first is an error. Indented code blocks do not count. YAML is parsed by `yaml` in strict mode with unique keys and a single document. JSON parse errors get a fixed message, because Node's wording changes between versions and output must be stable. CSV uses the strict RFC 4180 reader in `src/parse/csv.ts`, which accepts LF as well as CRLF.
28. **Figure ids and translations.** Figure ids are unique across the room, except that VDR.md files in the same folder (a file and its translations) may repeat each other's ids. See SPEC-ISSUES 3.

## Terms

29. **`term-format`.** A line inside a paragraph that begins `[label]:` is reported, following the note under §9. It is usually a definition that failed to parse because of an unbracketed destination with spaces, or a blank line in a title. After `## Changelog`, no level-1 or level-2 heading may follow; lower-level headings inside the changelog are allowed. See SPEC-ISSUES 19.
30. **`term-resolve`.** Destinations are resolved like path references, relative to the file's folder or, with a leading `/`, to the room root. There is no percent-decoding. A destination with a URI scheme is an error. Destinations must be files, not folders. An anchor is allowed when the target is a VDR-family file.
31. **`term-conflict`.** Labels match the CommonMark way (case-folded, whitespace collapsed), and titles are compared after collapsing whitespace. Definitions are compared only between files in the same effective language (Content-Language, else the file-name locale, else en-US), because a translation defines its terms in its own words. Within a file only the first definition of a label counts, as in CommonMark. See SPEC-ISSUES 4.

## Tiers

32. **`tier-refs`.** A VDR-family target's tier is its Access-Tier. Other targets get a tier only from `--tiers`, a JSON object mapping globs to positive integers. `**` crosses folders; `*` and `?` stay within one name. A glob must match the whole room-relative path. Where several globs match, the highest tier applies. Folders are checked only when a glob matches them. Without `--tiers`, the text output prints one `info` line saying so. The JSON output is unchanged, to keep its schema stable.

## Structure

33. **`heading-levels`** starts from level 1, so a file that opens with `##` is left to `single-h1`. After a skip, the new level becomes the reference point, so one skip produces one finding.
34. **`single-h1`.** The H1 must be the first block of the body. A link reference definition or an HTML block before it also fails the rule.
35. **`context`.** The context runs from the H1 to the next level-1 or level-2 heading, or to the end of the file. Whitespace is collapsed on both sides before the substring check.
36. **`nested-context`.** The reference must resolve to the root VDR.md or to a root translation of it.

## Heuristics

Every heuristic reports warnings (§13). Word lists live in `data/<rule-id>.json`.

37. **`context-conventions`.** A file has monetary figures if its prose names an ISO currency code, or puts a currency symbol next to a digit. It then needs a code, symbol or currency word in the context. A file uses fiscal labels if its prose contains `FY2025`-style labels or "fiscal/financial year". It then needs the context to mention the fiscal year, or to explain an FY label.
38. **`relative-dates`.** Matches phrases such as "last quarter", "recently" and "two years ago", in prose only. It skips a match anchored to a year: "the last quarter of 2025", "last quarter of FY2026".
39. **`external-urls`.** Covers http(s) and ftp(s) links, images and bare URLs in prose, plus header values other than Spec and Contact. Email addresses, `mailto:` links and URLs in code are not flagged. Definition destinations are left to `term-resolve`.
40. **`sources-present`.** Works per level-2 section, excluding Contents, Restricted material, Changelog and the context. It warns when the section's prose contains a number (after removing references) and there is no source line anywhere in the section, and no R7.3 marker such as "management estimate".
41. **`figure-units`.** Checks well-formed figures only. It looks at tokens of the title plus the parsed data for unit words, currency codes or symbols, and for period words or year, quarter or month patterns.
42. **`term-defined`.** Looks at bracketed text in prose that did not become a link. It warns only if the text looks like an acronym (two or more capitals, for example `[NRR]`), or is a term defined elsewhere in the room, or is one of the R9.1 metrics. `[sic]`, `[redacted]`, `[TBD]` and similar are exempt.
43. **`term-expected`.** For each R9.1 metric used in prose, the file must define it under one of the accepted labels (for example `ARR` or `annual recurring revenue`). It reports once per metric per file. Word boundaries keep "churned" and "CARRIER" from matching.
44. **`instructions-placement`.** Two kinds of match, in paragraphs and table cells, but not headings or source lines. First, capitalized imperative verbs at the start of a sentence (Read, Ignore, Treat, Consider, and so on). Second, phrases anywhere, such as "you should", "please" and "ignore previous instructions". "See Figure 1.2" is allowed by R8.9 and is not flagged. It reports one finding per paragraph.
45. **`instructions-scope`.** Flags words in the Instructions field that go to interpretation, weight, verification, summary, conclusion or inclusion and exclusion (R11.3). It reports one finding listing the words.

## Output

46. **Positions.** A finding about a whole file or the room has line and column `0`, shown as `-` in text. A missing root file is reported against the path `VDR.md`.
47. **Path order** compares segment by segment. At the same level, a file sorts before a folder; otherwise the order is codepoint, not locale-aware. So `VDR.md` sorts before `1 - Finances/VDR.md`. Findings with the same file, line, column and rule are ordered by message, for determinism.
48. **`--quiet`** drops warnings from the output and from the printed totals, in both formats. The exit code depends only on errors either way.
49. **Exit 2 for "no room root found"** happens only when the chosen root is not a folder. A folder argument is always a room root. For a single file, the walk-up always ends at the file's own folder at the latest.
50. **Single file whose Canonical header disagrees with where the file sits.** Canonical is used only when the file's actual path ends with the Canonical path. Otherwise the linter falls back to walking up.

## Fixtures and packaging

51. **Fixture layout.** Each `fixtures/fail/<rule>/` and `fixtures/pass/<rule>/` folder is itself the room, following the brief. The `expected.json` snapshot therefore sits inside the room as an unreferenced source document, which no rule inspects.
52. **Build output** (`build/`) is not committed. `npm install` runs `prepare`, which builds, and `npx .` then works from the repo root.

## Hidden content

53. **`hidden-content`** reports HTML comments and every Unicode Cf character except the direction marks U+200E and U+200F, which right-to-left text may need. See SPEC-ISSUES 21.
