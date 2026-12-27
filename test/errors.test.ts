import { expect, test } from 'bun:test';

import { CliError, formatError, UsageError } from '@/errors';
import { readFlags } from '@/options';

const caught = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return error;
  }
};

test('expected errors are a message, with a help hint for bad flags', () => {
  expect(formatError(new CliError('no network'))).toBe('Error: no network');
  expect(formatError(new UsageError('bad flag'))).toBe(
    'Error: bad flag\nRun `bun search.ts --help` for usage.',
  );
});

test('unknown flags and missing values are expected errors', () => {
  expect(formatError(caught(() => readFlags(['--nope'])))).toStartWith(
    "Error: Unknown option '--nope'\n",
  );
  expect(formatError(caught(() => readFlags(['--tlds'])))).toContain('argument missing');
});

test('bugs are not formatted, so their stack trace survives', () => {
  expect(formatError(new TypeError('boom'))).toBeUndefined();
});
