# Specification issues

Places where the VDR.md specification (`https://vdrmd.org/v/2026-09-draft`) was wrong or ambiguous, found while building the linter. **All 21 are resolved.** Each entry gives the decision and the wording to carry into the specification. The linter already follows every decision; "Linter" says whether that needed a change.

The wording is not yet in `spec.html`, and the linter cites the current draft's requirement numbers until it is. Removing CIM.md (issue 1) will renumber section 2, and the linter's requirement citations should be updated to match.

| # | Topic | Decision | Linter |
|---|---|---|---|
| 1 | CIM.md | Drop CIM.md from the format | Changed |
| 2 | Root translations, reserved names | Root rules apply; names stay English | No change |
| 3 | Figure ids in translations | Translations repeat ids | No change |
| 4 | Term conflicts in translations | Compare within one language | No change |
| 5 | Locale of an unsuffixed file | Its Content-Language | No change |
| 6 | `@4.2 "name"` with a duplicate index | The name disambiguates | No change |
| 7 | `#` in file names | Not allowed; `#` starts the anchor | Changed |
| 8 | `;` in locators | Not allowed at all | Changed |
| 9 | Case of `VDR.md` in the grammar | Case-sensitive literals | No change |
| 10 | Heading slugs | Fully specified, NFC first | Changed |
| 11 | Blank line after a figure heading | Allowed | Changed |
| 12 | Wrapped source lines | Allowed | No change |
| 13 | `@` boundary | Checked in the Markdown source | Changed |
| 14 | Listing nested translations | Not required | No change |
| 15 | Context with no level-2 heading | Runs to the end of the file | No change |
| 16 | Leading zeros in Access-Tier | Not allowed | No change |
| 17 | Trailing spaces in header values | Not part of the value | No change |
| 18 | Trailing spaces on `---` | Allowed | Changed |
| 19 | What may follow `## Changelog` | Changelog is the last section | No change |
| 20 | `header-block` citing R3.3 | Drop R3.3 from the rule | Changed |
| 21 | Right-to-left marks | U+200E and U+200F allowed | Changed |

## 1. CIM.md: removed from the format

**Problem.** R2.11 made CIM.md "follow every rule that applies to the root file", so a CIM companion had to repeat the room's whole Contents map.
**Decision.** Drop CIM.md. Agents can read the root VDR.md, and a separate CIM companion adds a second file to keep in step for no gain.
**Spec wording.** Remove R2.11 and R2.12, and the CIM.md entry in the §2.1 example tree. Keep R2.9 and R2.10, which are about the CIM document itself: the CIM stays a source document, and the root file still covers its scope. Remove `CIM.fr.md` from R2.14. In Appendix A: `file-name-vdr = %s"VDR" [ "." locale ] %s".md"`. In Appendix C: `root-file` becomes "A root file exists." (R2.1), and `file-name` becomes "File is named VDR.md or a valid locale variant; one per folder per locale."
**Linter.** Changed. CIM.md is an ordinary source document.

## 2. Root translations are root files; reserved names stay in English

**Decision.** A translation of the root file follows every root-file rule. Reserved section names are written in English in every language, so agents can find them without a lookup.
**Spec wording.** Add to §2.3: "A translation of the root file is a root file for the purposes of this specification." Add to §4.4: "Reserved names are written in English in every language, including translations."
**Linter.** No change.

## 3. Translations repeat figure ids

**Decision.** A translation repeats the figure ids of the file it translates.
**Spec wording.** R8.2: "Figure ids MUST be unique within the data room, except that a translation repeats the ids of the file it translates."
**Linter.** No change. VDR.md files in the same folder may share ids.

## 4. Term conflicts are compared within one language

**Decision.** R9.6 applies between files in the same language.
**Spec wording.** R9.6: "A term MUST NOT be defined differently in two files of the same data room written in the same language. A translation's definitions MUST say the same as those of the file it translates."
**Linter.** No change. Files are grouped by Content-Language, else the file-name locale, else en-US.

## 5. An unsuffixed file's locale is its Content-Language

**Spec wording.** R2.2, append: "The locale of a file without a locale suffix is its Content-Language." The default stays en-US, as in the §3 table. So `VDR.md` and `VDR.en-US.md` in one folder conflict unless VDR.md declares another language.
**Linter.** No change.

## 6. A file name disambiguates an index reference

**Spec wording.** R6.5: "An index reference MUST match exactly one folder or document in the room whose index number is that index and, where the reference gives a file name, whose name is that file name."
**Linter.** No change.

## 7. `#` always starts an anchor

**Decision.** `#` is not a file-name character. In a path reference, `#` always begins the anchor.
**Spec wording.** Appendix A: `pchar = %x20-21 / %x24-2E / %x30-7E / UTF8-non-ascii ; any printable character except DQUOTE, "#" and "/"`. Add to R2.8: "Names of source documents and folders SHOULD NOT contain #, which cannot be referenced."
**Linter.** Changed. A path is split at its only `#`. A second `#`, an empty anchor, or a `#` in an index reference's file name is a `refs-resolve` error.
**Note.** Anchors point into VDR.md files only (R6.7). To point into a source document, such as a section of a PDF, use a locator: `@"DisasterRecovery.pdf" pages 12-15`.

## 8. Locators never contain `;`

**Decision.** `;` separates sources and nothing else. A sheet whose name contains `;` cannot be cited by name; cite it by its position or rename it.
**Spec wording.** Appendix A: `locator = 1*( %x20-3A / %x3C-7E / UTF8-non-ascii ) ; printable characters except ";"`. Add to R6.8: "A locator MUST NOT contain ;."
**Linter.** Changed. A locator ends at the first `;`.

## 9. The file-name grammar is case-sensitive

**Spec wording.** Appendix A: use RFC 7405 case-sensitive literals (see issue 1 for the full production), and add [RFC7405] to the normative references.
**Linter.** No change. Case variants such as `vdr.md` or `Vdr.md` are reported as `file-name` errors, and are not linted as VDR.md files.

## 10. Heading slugs are fully specified

**Spec wording.** Replace the slug paragraph in Appendix A: "The anchor for a heading is derived from its rendered text, without Markdown syntax: normalize it to Unicode NFC; lowercase it with the locale-independent Unicode default case mapping; treat each line break as a space; remove every character that is not a Unicode letter (general category L), an ASCII digit 0-9, a space or a hyphen; replace each space with a hyphen; and collapse repeated hyphens. … An anchor in a reference is compared after NFC normalization."
**Linter.** Changed. Slugs and anchors are NFC-normalized, and line breaks count as spaces.

## 11. A blank line may follow a figure heading

**Spec wording.** R8.3: "The first block after the figure heading MUST be a source line. Blank lines between them are allowed."
**Linter.** Changed. A blank line there is accepted.

## 12. Source lines may wrap

**Spec wording.** R7.1, append: "A source line MAY wrap onto further lines of the same paragraph; each line break is read as a single space."
**Linter.** No change.

## 13. The `@` boundary is checked in the Markdown source

**Decision.** The boundary rule applies to the source text. So `**Finances**@1` and `*@1*` are not references, and a backslash before `@` (`\@1`) writes a literal @ that is not a reference.
**Spec wording.** R6.1, second sentence: "In the Markdown source, the @ of a reference MUST be at the start of a line or follow whitespace or an opening parenthesis, so that an address such as jared@piedpiper.com, or an @ escaped with a backslash, is not read as one."
**Linter.** Changed.

## 14. Nested translations need not be listed

**Spec wording.** R4.6, append: "A translation need not be listed separately from the file it translates."
**Linter.** No change.

## 15. The context runs to the end of the file when there is no level-2 heading

**Spec wording.** R4.2: "The text between the level-1 heading and the first level-2 heading, or the end of the file if there is none (the context), …"
**Linter.** No change.

## 16. Access-Tier has no leading zeros

**Spec wording.** R10.1: "Access-Tier MUST be a positive integer written without leading zeros." Appendix A: `access-tier = %x31-39 *DIGIT`.
**Linter.** No change. `01` is a `header-block` error.

## 17. Trailing whitespace is not part of a header value

**Spec wording.** R3.2, append: "Trailing whitespace is not part of the value."
**Linter.** No change.

## 18. Delimiter lines may carry trailing whitespace

**Spec wording.** R3.1: "The first line of the file MUST be ---, optionally followed by whitespace. The header block MUST end with a line containing only --- and optional trailing whitespace, followed by a blank line." Appendix A: `delimiter = "---" *WSP EOL`, and `header-block = delimiter 1*field delimiter EOL`.
**Linter.** Changed.

## 19. Changelog is the last section

**Spec wording.** R12.2: "A file MAY end with a ## Changelog section listing changes by date and Version, newest first. It MUST be the last section; only the file's definitions (R9.2) follow it."
**Linter.** No change. Lower-level headings inside the changelog are allowed.

## 20. `header-block` does not cite R3.3

**Spec wording.** Appendix C, `header-block` row: requirements "R3.1-3.2, R3.4-3.7, R10.1". R3.3 stays a SHOULD with no lint rule.
**Linter.** Changed.

## 21. Right-to-left marks are allowed

**Decision.** U+200E and U+200F change how text is laid out, visibly, rather than hiding it, and Arabic and Hebrew text can need them.
**Spec wording.** R11.4: "…invisible characters (any character of Unicode general category Cf, such as U+200B zero width space, other than a byte order mark, which R2.4 already forbids, and the direction marks U+200E and U+200F)…" Appendix C, `hidden-content`: "No HTML comments and no characters of Unicode general category Cf, other than the direction marks U+200E and U+200F."
**Linter.** Changed.
