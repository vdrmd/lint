# Specification issues

Places where the VDR.md specification (`https://vdrmd.org/v/2026-09-draft`) looks wrong or ambiguous, found while building the linter. Each entry gives the requirement, the problem, what the linter does today (see [DECISIONS.md](DECISIONS.md)), and a suggested fix. None of these has been changed in the specification.

## 1. R2.11 and R4.6: CIM.md must repeat the full Contents map

**Problem.** R2.11 says CIM.md "MUST follow every rule in this specification that applies to the root file". R4.6 requires the root file's `## Contents` to list every nested file. Read together, a CIM companion must carry the whole room map, which is probably not the intent for a document scoped to the CIM.
**Linter today.** Applies R4.5, R4.6 and the Contents listing to CIM.md.
**Suggested fix.** List the root-file rules that apply to CIM.md. Alternatively, say that its Contents lists only what is in the CIM's scope.

## 2. Are root translations root files? Are reserved names translated?

**Problem.** "Root file" is defined as "the VDR.md file in the room root", so `VDR.de-DE.md` in the root is technically not one. Yet it covers the same scope (R2.15), and a reader would expect it to have Contents and the same H1. Separately, §4.4 reserves `Contents`, `Changelog` and `Restricted material`, but does not say whether a German file writes `## Contents` or `## Inhalt`.
**Linter today.** Treats root translations as root files. Matches reserved names in English only.
**Suggested fix.** State that translations of the root file follow the root-file rules. State whether reserved section names stay in English in every language, or list accepted translations.

## 3. R8.2 unique figure ids versus translations

**Problem.** A translation must cover the same scope as its source (R2.15), so it repeats the source's figures. R8.2 requires ids to be unique within the data room, which a translated figure cannot be.
**Linter today.** Lets files in the same folder with the same base name repeat each other's ids.
**Suggested fix.** "Figure ids MUST be unique within the data room, except that a translation repeats the ids of the file it translates."

## 4. R9.6 term conflicts versus translations

**Problem.** A translation defines `[ARR]` with a title in its own language. Under R9.6 that is "defined differently in two files".
**Linter today.** Compares definitions only between files in the same language.
**Suggested fix.** Scope R9.6 to files in the same language. A translation's definitions should say the same thing as its source's.

## 5. R2.2: the locale of a file without a suffix

**Problem.** "A folder MUST NOT contain more than one VDR.md file in the same locale." The locale of `VDR.md` itself is not defined. It could be its Content-Language, en-US by default, or no locale at all. That decides whether `VDR.md` plus `VDR.en-US.md` is a violation.
**Linter today.** Uses Content-Language, defaulting to en-US.
**Suggested fix.** Say that the locale of an unsuffixed file is its Content-Language.

## 6. R6.5: index references that give a file name

**Problem.** R6.5 says an index reference must match exactly one entry with that index. R6.6 allows `@4.2 "name"`. It is unclear whether the name disambiguates when two entries share an index (for example two `4.2 - …` files in different folders), or whether that is still an error.
**Linter today.** The name narrows the match.
**Suggested fix.** Say which. If the name disambiguates, R6.5 should say "…exactly one folder or document whose index number is that index and, where given, whose name is that file name".

## 7. Appendix A: `pchar` includes `#`

**Problem.** `pchar` includes `%x23` (`#`), so `@"a#b"` parses both as a path named `a#b` and as path `a` with anchor `b`.
**Linter today.** Tries the whole string as a path first, then splits at the last `#`.
**Suggested fix.** Exclude `#` from `pchar` (it is rare in data room names), or state the resolution order.

## 8. Appendix A: locators can contain the separator

**Problem.** `locator = 1*( VCHAR / SP / UTF8-non-ascii )` includes `;`, so `Source: @1 sheet "A; B"; @2` has more than one parse.
**Linter today.** A locator ends at the first `;` outside double quotes.
**Suggested fix.** Define the locator so that `;` appears only inside a quoted string.

## 9. Appendix A: `file-name-vdr` literals are case-insensitive in ABNF

**Problem.** ABNF string literals such as `"VDR"` are case-insensitive (RFC 5234 §2.3), so the grammar accepts `vdr.md`. R2.3 requires the exact case.
**Linter today.** Requires the exact case.
**Suggested fix.** Use case-sensitive literals, `%s"VDR" / %s"CIM"` and `%s".md"` (RFC 7405).

## 10. Appendix A: heading slugs are underspecified

**Problem.** "A digit" does not say whether it means ASCII 0-9 or any Unicode decimal digit. "Lowercasing" does not say whether it is locale-independent. Unicode normalization is not mentioned: a heading written with a decomposed `Ü` (U+0055 U+0308) loses the combining mark and slugs to `ubersicht`, not `übersicht`. The rendered text of a multi-line setext heading contains a line break, which the algorithm silently drops.
**Linter today.** ASCII digits, locale-independent lowercasing, no normalization, line breaks dropped.
**Suggested fix.** Specify NFC normalization first, locale-independent lowercase, ASCII digits, and line breaks treated as spaces.

## 11. R8.3: "the line immediately after"

**Problem.** Taken literally, a blank line between the figure heading and its source line is an error. Many Markdown authors and formatters put a blank line after every heading, and every example in the specification happens to omit it.
**Linter today.** Strict, as written.
**Suggested fix.** Either keep this and call it out in a note, since formatters will fight it, or say "the first block after the figure heading".

## 12. R7.1 and Appendix A: are source lines one line or one paragraph?

**Problem.** R7.1 defines a source line as "a paragraph", but the `source-line` production has no line breaks. A long source line hard-wrapped by an editor becomes two lines of one paragraph.
**Linter today.** Reads soft line breaks as a single space.
**Suggested fix.** State whether wrapping is allowed.

## 13. R6.1: "follow whitespace" in source or in rendered text?

**Problem.** The boundary rule does not say whether it applies to the Markdown source or to the rendered text. In `**Finances**@1` the rendered `@` follows `s`, and in the source it follows `*`. In `*@1*` the source `@` follows `*`, and the rendered text starts with `@`.
**Linter today.** Uses the character before the `@` in the text node, or in the source when the `@` starts a node.
**Suggested fix.** State that the rule applies to the source text, and that emphasis delimiters are not boundaries.

## 14. Appendix C `nested-listed` versus R4.6

**Problem.** R4.6 says Contents lists "every nested file available at its access tier". It does not say whether nested translations (`1 - Finances/VDR.de-DE.md`) must be listed too.
**Linter today.** Only nested files named exactly `VDR.md`.
**Suggested fix.** Say that translations need not be listed separately.

## 15. R4.2: where the context ends without a level-2 heading

**Problem.** The context is "the text between the level-1 heading and the first level-2 heading". A short nested file may have no level-2 heading at all.
**Linter today.** The context runs to the end of the file.
**Suggested fix.** "…and the first level-2 heading, or the end of the file."

## 16. R10.1: leading zeros in Access-Tier

**Problem.** "A positive integer" does not say whether `01` is acceptable.
**Linter today.** Rejects it.
**Suggested fix.** Give a grammar: `access-tier = %x31-39 *DIGIT`.

## 17. R3.2 and Appendix A: trailing whitespace in field values

**Problem.** `field-value = *( VCHAR / SP / UTF8-non-ascii )` makes trailing spaces part of the value, so `Version: v1.3 ` differs from `Version: v1.3`. Headers are hand-edited, and nobody means that.
**Linter today.** Trims trailing whitespace from values.
**Suggested fix.** Say that trailing whitespace is not part of the value, as RFC 9110 §5.5 does for HTTP.

## 18. R3.1: the closing `---` with trailing spaces

**Problem.** "A line containing only `---`" rules out `--- ` with a trailing space. Editors add such spaces, and the resulting error ("header block is not closed") is hard to see.
**Linter today.** Strict, as written.
**Suggested fix.** Either allow trailing whitespace on the delimiter lines, or keep it strict and say so in a note.

## 19. R12.2: what may follow `## Changelog`

**Problem.** "Only the file's definitions follow it." Read literally, this forbids the changelog's own list items. The intent is presumably that no other section follows it.
**Linter today.** No level-1 or level-2 heading may follow `## Changelog`; its content, and lower-level headings, are allowed.
**Suggested fix.** "It MUST be the last section; only the file's definitions (R9.2) follow it."

## 20. Appendix C `header-block` cites R3.3, a SHOULD

**Problem.** `header-block` is an error-level rule, but R3.3 (Hyphenated-Title-Case) is a SHOULD, which §13 says is reported as a warning. The rule cannot enforce R3.3 without breaking §13.
**Linter today.** Does not check field-name casing.
**Suggested fix.** Drop R3.3 from `header-block`, or add a warning-level rule for field-name casing.

## 21. R11.4: right-to-left marks

**Problem.** Every Cf character is forbidden, including U+200E and U+200F. Arabic and Hebrew text can need these to render correctly. This is a known, accepted tradeoff for the beta.
**Linter today.** Reports them.
**Suggested fix.** When a right-to-left room turns up, allow U+200E and U+200F. Hebrew or Arabic readers can see their effect, so they do not hide content the way U+200B does.
