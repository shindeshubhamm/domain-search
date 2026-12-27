import { expect, test } from 'bun:test';

import { readFlags, scanOptions } from '@/options';

const parse = (...argv: string[]) => scanOptions(readFlags(argv));

test('defaults', () => {
  expect(parse()).toMatchObject({
    length: 2,
    tlds: ['com'],
    delayMs: 400,
    limit: Infinity,
    save: true,
    from: '',
  });
});

test('TLDs are normalized and deduplicated', () => {
  expect(parse('--tlds', '.XYZ, in,xyz').tlds).toEqual(['xyz', 'in']);
});

test('the dictionary defaults to four letters, your own list to every length', () => {
  expect(parse('--pattern', 'words').wordLength).toBe(4);
  expect(parse('--pattern', 'words', '--words', 'mine.txt').wordLength).toBeUndefined();
  expect(parse('--pattern', 'words', '--length', '5').wordLength).toBe(5);
});

test('invalid combinations are rejected', () => {
  expect(() => parse('--pattern', 'nope')).toThrow('--pattern must be one of');
  expect(() => parse('--pattern', 'cvc', '--length', '3')).toThrow('--length does not apply');
  expect(() => parse('--words', 'mine.txt')).toThrow('--words needs');
  expect(() => parse('--limit', '0')).toThrow('positive integer');
});
