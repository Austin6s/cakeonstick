// Checks that the two language files say the same things, so one language cannot drift
// from the other unnoticed (an ingredient, a price or a lead time changed in one only).
// It cannot read meaning; it compares what can be compared exactly:
//  - no text is empty in either language;
//  - every pair of texts carries the same numbers (prices, sizes, days, nutrition);
//  - the lists (sets, packages, steps, FAQs, nutrition panels) have the same entries in
//    the same order, and each set has the same pieces;
//  - where a set lists its pieces, each piece is the same cake and the same coating in
//    both languages, by the list of pairs below.
// TypeScript already makes both files define the same keys (src/content/types.ts).
import { en } from '../src/content/en.ts';
import { zh } from '../src/content/zh.ts';

const errors = [];
const numbers = (text) => (String(text).match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,/g, '')).join(' ');

// What a piece can be made of, in English and in Chinese. A new cake or coating is added
// here, which is where the two wordings are tied together.
const MADE_OF = [
  ['Vanilla cake', '香草蛋糕'],
  ['Chocolate cake', '巧克力蛋糕'],
  ['Red velvet cake', '紅絲絨蛋糕'],
  ['vanilla white chocolate coating', '香草白巧克力淋面'],
  ['semi-sweet chocolate coating', '苦甜巧克力淋面'],
  ['white chocolate coating', '白巧克力淋面'],
];
const inChinese = (part) => MADE_OF.find(([english]) => english.toLowerCase() === part.toLowerCase())?.[1];

/** Compares one English text with its Chinese counterpart. */
function sameText(where, a, b) {
  if (!String(a).trim() || !String(b).trim()) return errors.push(`${where}: empty in ${String(a).trim() ? 'Chinese' : 'English'}`);
  if (numbers(a) !== numbers(b)) errors.push(`${where}: the numbers differ: English "${a}" / Chinese "${b}"`);
}

for (const key of Object.keys(en.strings)) sameText(`strings.${key}`, en.strings[key], zh.strings[key]);

const IDS = ['id', 'key', 'n']; // fields that name an entry: identical in both languages
const MAY_BE_EMPTY = ['badge'];
for (const list of ['products', 'packages', 'steps', 'faqs', 'nutrition']) {
  if (en[list].length !== zh[list].length) {
    errors.push(`${list}: ${en[list].length} in English, ${zh[list].length} in Chinese`);
    continue;
  }
  en[list].forEach((a, i) => {
    const b = zh[list][i];
    const where = `${list}[${i}]${a.id ? ` (${a.id})` : ''}`;
    for (const field of Object.keys(a)) {
      if (IDS.includes(field)) {
        if (a[field] !== b[field]) errors.push(`${where}.${field}: "${a[field]}" in English, "${b[field]}" in Chinese`);
      } else if (Array.isArray(a[field])) {
        if (a[field].length !== b[field]?.length) errors.push(`${where}.${field}: ${a[field].length} in English, ${b[field]?.length ?? 0} in Chinese`);
      } else if (!(MAY_BE_EMPTY.includes(field) && a[field] === '' && b[field] === '')) {
        sameText(`${where}.${field}`, a[field], b[field]);
      }
    }
    (a.flavors ?? []).forEach((piece, j) => {
      const other = b.flavors?.[j];
      if (!other) return;
      sameText(`${where} piece ${j + 1} name`, piece.name, other.name);
      // A set with one line (the single-flavor set) describes itself in a sentence, not in parts.
      if (a.flavors.length < 2) return;
      const english = piece.desc.split(/,\s*/);
      const unknown = english.filter((part) => !inChinese(part));
      if (unknown.length) {
        errors.push(`${where} piece ${j + 1}: "${unknown.join('", "')}" is not in the MADE_OF list in scripts/check-content.mjs. Add it there with its Chinese.`);
      } else if (english.map(inChinese).join('，') !== other.desc) {
        errors.push(`${where} piece ${j + 1}: English says "${piece.desc}", Chinese says "${other.desc}"`);
      }
    });
  });
}

if (errors.length) {
  console.error(`Content check failed: the two languages differ (${errors.length}):\n` + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log('Content check passed (English and Chinese match: entries, pieces and numbers).');
