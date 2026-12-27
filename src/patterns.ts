import { UsageError } from './errors';
export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
export const DICTIONARY = '/usr/share/dict/words';
const VOWELS = 'aeiou';
const CONSONANTS = [...ALPHABET].filter((c) => !VOWELS.includes(c)).join('');

// Every string of the given length built from the given letters.
export function* combos(len: number, letters = ALPHABET): Generator<string> {
  if (len === 0) {
    yield '';
    return;
  }
  for (const prefix of combos(len - 1, letters)) {
    for (const c of letters) yield prefix + c;
  }
}

export function* cvc() {
  for (const first of CONSONANTS) {
    for (const vowel of VOWELS) {
      for (const last of CONSONANTS) yield first + vowel + last;
    }
  }
}

export function* cvcv() {
  for (const start of cvc()) {
    for (const vowel of VOWELS) yield start + vowel;
  }
}

// abab, abba and aabb shapes. A Set because a = b gives the same name in all three.
export const repeats = () => {
  const found = new Set<string>();
  for (const [a, b] of combos(2) as Iterable<string>) {
    for (const name of [`${a}${b}${a}${b}`, `${a}${b}${b}${a}`, `${a}${a}${b}${b}`])
      found.add(name);
  }
  return [...found].sort();
};

export const loadWords = async (path: string, wordLength?: number) => {
  const file = Bun.file(path);
  if (!(await file.exists())) throw new UsageError(`word list not found: ${path}`);
  let words = (await file.text()).split('\n').map((w) => w.trim());
  // Capitalized entries in the system dictionary are proper nouns, so leave them out.
  if (path !== DICTIONARY) words = words.map((w) => w.toLowerCase());
  const valid = words.filter((w) => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(w));
  return [...new Set(wordLength ? valid.filter((w) => w.length === wordLength) : valid)];
};

export function* hex() {
  for (const len of [1, 2]) {
    for (const tail of combos(len)) yield `0x${tail}`;
  }
}

export function* dev() {
  for (const root of combos(2)) {
    for (const suffix of ['x', '0', 'd']) yield root + suffix;
  }
}

// Patterns marked sized follow --length; the others have a fixed shape.
type Shape = { length: number; words: string[] };

export const PATTERNS: Record<
  string,
  { sized?: boolean; names: (shape: Shape) => Iterable<string> }
> = {
  all: { sized: true, names: ({ length }) => combos(length) },
  home: { sized: true, names: ({ length }) => combos(length, 'asdfghjkl') },
  left: { sized: true, names: ({ length }) => combos(length, 'qwertasdfgzxcv') },
  right: { sized: true, names: ({ length }) => combos(length, 'yuiophjklnm') },
  cvc: { names: cvc },
  hex: { names: hex },
  dev: { names: dev },
  words: { sized: true, names: ({ words }) => words },
  repeat: { names: repeats },
  cvcv: { names: cvcv },
};
