// Byte Golf: sort TSV rows from stdin by column two, numeric-aware.
// Digit runs compare by value (leading zeros ignored, longer run wins
// on a tie of value only after all else), other text lexicographically.
import { readFileSync } from 'node:fs';

const input = readFileSync(0, 'utf8');
const rows = input.split('\n');
if (rows.length && rows[rows.length - 1] === '' && input.endsWith('\n')) rows.pop();
for (let i = 0; i < rows.length; i++) rows[i] = rows[i].replace(/\r$/, '');

function key(s: string): (string | number)[] {
  const parts: (string | number)[] = [];
  let i = 0;
  while (i < s.length) {
    const digit = s[i] >= '0' && s[i] <= '9';
    let j = i;
    while (j < s.length && ((s[j] >= '0' && s[j] <= '9') === digit)) j++;
    const run = s.slice(i, j);
    if (digit) {
      const trimmed = run.replace(/^0+/, '');
      parts.push(trimmed.length, trimmed);
    } else {
      parts.push(run);
    }
    i = j;
  }
  return parts;
}

const decorated = rows.map((row, idx) => ({
  row,
  idx,
  k: key(row.split('\t')[1] ?? ''),
}));

decorated.sort((a, b) => {
  const n = Math.min(a.k.length, b.k.length);
  for (let i = 0; i < n; i++) {
    const x = a.k[i];
    const y = b.k[i];
    if (x === y) continue;
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    return String(x) < String(y) ? -1 : 1;
  }
  return a.k.length - b.k.length || a.idx - b.idx;
});

process.stdout.write(decorated.map((d) => d.row).join('\n') + (rows.length ? '\n' : ''));
