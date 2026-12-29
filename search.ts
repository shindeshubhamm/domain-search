#!/usr/bin/env bun
// Entry point. Run `bun search.ts --help` for the options.
import { main } from './src/cli';
import { formatError } from './src/errors';

try {
  await main(process.argv.slice(2));
} catch (error) {
  const message = formatError(error);
  // Anything unexpected is a bug, so keep its stack trace.
  if (!message) throw error;
  console.error(message);
  process.exitCode = 1;
}
