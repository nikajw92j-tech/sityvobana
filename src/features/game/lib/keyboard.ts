// ქართული ეკრანული კლავიატურა (სტანდარტული ლათინური განლაგების მიხედვით)
export const KEY_ROWS: string[][] = [
  ['ქ', 'წ', 'ე', 'რ', 'ტ', 'ყ', 'უ', 'ი', 'ო', 'პ'],
  ['ა', 'ს', 'დ', 'ფ', 'გ', 'ჰ', 'ჯ', 'კ', 'ლ'],
  ['ჭ', 'ღ', 'თ', 'შ', 'ჟ', 'ძ', 'ჩ'],
  ['ENTER', 'ზ', 'ხ', 'ც', 'ვ', 'ბ', 'ნ', 'მ', 'BACK'],
];

// ფიზიკური კლავიატურა: ლათინური ასო -> ქართული
const LOWER: Record<string, string> = {
  a: 'ა', b: 'ბ', g: 'გ', d: 'დ', e: 'ე', v: 'ვ', z: 'ზ', t: 'ტ', i: 'ი', k: 'კ',
  l: 'ლ', m: 'მ', n: 'ნ', o: 'ო', p: 'პ', r: 'რ', s: 'ს', u: 'უ', f: 'ფ', q: 'ქ',
  y: 'ყ', c: 'ც', w: 'წ', x: 'ხ', j: 'ჯ', h: 'ჰ',
};
const UPPER: Record<string, string> = {
  W: 'ჭ', R: 'ღ', T: 'თ', S: 'შ', J: 'ჟ', Z: 'ძ', C: 'ჩ',
};

export function mapPhysicalKey(key: string): string | null {
  if (/^[ა-ჰ]$/.test(key)) return key; // ქართული განლაგება უკვე ჩართულია
  if (UPPER[key]) return UPPER[key];
  const lower = key.toLowerCase();
  if (key.length === 1 && LOWER[lower]) return LOWER[lower];
  return null;
}
