// A strict RFC 4180 reader. CRLF and LF record separators are both accepted.

export type CsvResult = { ok: true; rows: string[][] } | { ok: false; message: string; line: number };

export function parseCsv(text: string): CsvResult {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let line = 1;
  let i = 0;
  let quotedField = false;

  const endRow = () => {
    row.push(field);
    rows.push(row);
    row = [];
    field = '';
  };

  while (i < text.length) {
    const c = text[i];
    if (c === '"') {
      if (field !== '' || quotedField) return { ok: false, message: 'a quote appears inside an unquoted field', line };
      quotedField = true;
      i++;
      for (;;) {
        if (i >= text.length) return { ok: false, message: 'a quoted field is not closed', line };
        if (text[i] === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i += 2;
            continue;
          }
          i++;
          break;
        }
        if (text[i] === '\n') line++;
        field += text[i++];
      }
      const after = text[i];
      if (after !== undefined && after !== ',' && after !== '\n' && !(after === '\r' && text[i + 1] === '\n')) {
        return { ok: false, message: 'text follows a closing quote', line };
      }
      continue;
    }
    if (c === ',') {
      row.push(field);
      field = '';
      quotedField = false;
      i++;
    } else if (c === '\n' || (c === '\r' && text[i + 1] === '\n')) {
      endRow();
      quotedField = false;
      i += c === '\r' ? 2 : 1;
      line++;
    } else if (c === '\r') {
      return { ok: false, message: 'a bare carriage return appears outside quotes', line };
    } else {
      if (quotedField) return { ok: false, message: 'text follows a closing quote', line };
      field += c;
      i++;
    }
  }
  // A final record without a trailing line break.
  if (field !== '' || row.length > 0 || quotedField) endRow();

  if (rows.length === 0) return { ok: false, message: 'there is no header row', line: 1 };
  const width = rows[0].length;
  if (rows[0].some(h => h.trim() === '')) return { ok: false, message: 'the header row has an empty column name', line: 1 };
  for (let r = 1; r < rows.length; r++) {
    if (rows[r].length !== width) {
      return { ok: false, message: `row ${r + 1} has ${rows[r].length} fields, the header has ${width}`, line: r + 1 };
    }
  }
  return { ok: true, rows };
}
