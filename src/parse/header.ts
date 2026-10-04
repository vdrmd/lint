// Hand-written parser for the Appendix A `header-block` grammar. §3 forbids
// reading the block with a YAML parser.

export interface HeaderField {
  name: string;
  /** Lower-cased name: field names are case-insensitive (R3.3). */
  key: string;
  /** The value, with continuation lines joined by a single space (R3.2). */
  value: string;
  line: number;
  column: number;
}

export interface HeaderIssue {
  line: number;
  column: number;
  message: string;
  requirements: string[];
}

export interface Header {
  /** False when the first line is not `---`. */
  present: boolean;
  fields: HeaderField[];
  issues: HeaderIssue[];
  /** 0-based index of the first line after the block (all lines when absent). */
  bodyStartLine: number;
}

const FIELD = /^([A-Za-z][A-Za-z0-9-]*):[ \t]*(.*)$/;
// field-value = *( VCHAR / SP / UTF8-non-ascii )
const BAD_VALUE_CHAR = /[\u0000-\u001f\u007f]/;

/** Splits on LF, dropping a CR before it, so LF and CRLF read the same. */
export function splitLines(text: string): string[] {
  return text.split('\n').map(l => (l.endsWith('\r') ? l.slice(0, -1) : l));
}

export function parseHeader(text: string): Header {
  const lines = splitLines(text);
  // A final line break ends the last line; it does not start an empty one.
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  const issues: HeaderIssue[] = [];
  const fields: HeaderField[] = [];

  if (lines[0]?.trimEnd() !== '---') {
    issues.push({ line: 1, column: 1, message: 'File does not open with a header block: the first line must be ---', requirements: ['R3.1'] });
    return { present: false, fields, issues, bodyStartLine: 0 };
  }

  let current: HeaderField | null = null;
  let close = -1;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trimEnd() === '---') {
      close = i;
      break;
    }
    const lineNo = i + 1;
    if (line.startsWith(' ')) {
      if (!current) {
        issues.push({ line: lineNo, column: 1, message: 'Continuation line does not follow a field', requirements: ['R3.2'] });
        continue;
      }
      const part = line.trim();
      if (BAD_VALUE_CHAR.test(part)) {
        issues.push({ line: lineNo, column: 1, message: `Value of ${current.name} contains a control character`, requirements: ['R3.2'] });
      }
      if (part) current.value = current.value ? `${current.value} ${part}` : part;
      continue;
    }
    const m = FIELD.exec(line);
    if (!m) {
      const what = line.trim() === '' ? 'Blank line inside the header block' : `Header line is not a field: ${JSON.stringify(line)}`;
      issues.push({ line: lineNo, column: 1, message: what, requirements: ['R3.2'] });
      current = null;
      continue;
    }
    const value = m[2].trimEnd();
    if (BAD_VALUE_CHAR.test(value)) {
      issues.push({ line: lineNo, column: m[1].length + 2, message: `Value of ${m[1]} contains a control character`, requirements: ['R3.2'] });
    }
    current = { name: m[1], key: m[1].toLowerCase(), value, line: lineNo, column: 1 };
    fields.push(current);
  }

  if (close === -1) {
    issues.push({ line: 1, column: 1, message: 'Header block is not closed by a line containing only ---', requirements: ['R3.1'] });
    return { present: true, fields, issues, bodyStartLine: lines.length };
  }
  if (fields.length === 0) {
    issues.push({ line: 1, column: 1, message: 'Header block contains no fields', requirements: ['R3.4'] });
  }
  if (close + 1 >= lines.length || lines[close + 1].trim() !== '') {
    issues.push({ line: close + 1, column: 1, message: 'Header block must be followed by a blank line', requirements: ['R3.1'] });
  }
  return { present: true, fields, issues, bodyStartLine: close + 1 };
}

export function getField(header: Header, key: string): HeaderField | undefined {
  return header.fields.find(f => f.key === key);
}
