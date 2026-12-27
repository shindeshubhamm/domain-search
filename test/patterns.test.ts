import { expect, test } from 'bun:test';

import { combos, dev, findPattern, hex, loadWords, repeats, shaped } from '@/patterns';

test('fixed patterns have the sizes the help text states', () => {
  expect([...shaped('cvc')]).toHaveLength(2205);
  expect([...shaped('cvcv')]).toHaveLength(11025);
  expect([...hex()]).toHaveLength(702);
  expect([...dev()]).toHaveLength(2028);
  expect(repeats()).toHaveLength(1976);
});

test('combos are alphabetical and limited to the given letters', () => {
  expect([...combos(2, 'ab')]).toEqual(['aa', 'ab', 'ba', 'bb']);
});

test('a word list is lowercased, deduplicated and filtered', async () => {
  const path = `${import.meta.dir}/words.fixture.txt`;
  expect(await loadWords(path)).toEqual(['lamp', 'fern', 'google']);
  expect(await loadWords(path, 4)).toEqual(['lamp', 'fern']);
});

test('a missing word list is an error', async () => {
  expect(loadWords('/nope')).rejects.toThrow('word list not found');
});

test('a custom shape puts consonants and vowels where asked', () => {
  const names = [...shaped('ccv')];
  expect(names).toHaveLength(21 * 21 * 5);
  expect(names[0]).toBe('bba');
  expect(names.every((name) => /^[^aeiou]{2}[aeiou]$/.test(name))).toBe(true);
});

test('only known names and c/v shapes are patterns', () => {
  expect(findPattern('ccvvc')).toBeDefined();
  expect(findPattern('cvx')).toBeUndefined();
  expect(findPattern('constructor')).toBeUndefined();
});
