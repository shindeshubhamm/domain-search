// A problem the person running the tool can fix, so it is shown without a stack trace.
export class CliError extends Error {}

// A CliError about the flags, which the help text can sort out.
export class UsageError extends CliError {}

const HINT = 'Run `bun search.ts --help` for usage.';

// Returns what to print for an expected error, or undefined for a bug.
export const formatError = (error: unknown) => {
  if (!(error instanceof Error)) return undefined;
  // parseArgs reports unknown flags and missing values with these codes.
  const badFlag = (error as NodeJS.ErrnoException).code?.startsWith('ERR_PARSE_ARGS');
  if (badFlag) return `Error: ${error.message.split('. ')[0]}\n${HINT}`;
  if (error instanceof UsageError) return `Error: ${error.message}\n${HINT}`;
  if (error instanceof CliError) return `Error: ${error.message}`;
  return undefined;
};
