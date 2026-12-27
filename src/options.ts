import { parseArgs } from 'node:util';

import { UsageError } from './errors';
import { DICTIONARY, findPattern, PATTERNS } from './patterns';
import { RESULTS_FILE } from './results';

export const HELP = `Find short domains with no registration record, using RDAP.

Usage: bun search.ts [options]

Options:
  --pattern <p>  which names to try (default: all)
  --words <file> your own word list for --pattern words, one word per line
  --length <n>   letters in the name, for all/home/left/right/words
                 (default: 2; words: 4, or every length with --words)
  --from <name>  skip names that sort before this one, e.g. mmmm
  --tlds <list>  comma-separated TLDs (default: com)
  --delay <ms>   pause between lookups on one server (default: 400)
  --limit <n>    stop after n lookups per TLD in this run (default: no limit)
  --no-save      don't read or write ${RESULTS_FILE}
  --list-tlds    show a table of supported TLDs
  -h, --help     show this help

Patterns:
  all    every combination of a-z
  home   only home-row keys (asdfghjkl)
  left   only left-hand keys (qwertasdfgzxcv)
  right  only right-hand keys (yuiophjklnm)
  hex    0x plus 1-2 letters, like 0xsh (702 names)
  dev    2 letters plus x, 0 or d, like shx or std (2,028 names)
  words  dictionary words, like lamp or fern (from ${DICTIONARY})
  repeat four letters that repeat, like zozo, lool or kkoo (1,976 names)

  Or spell a shape with c (consonant, including y) and v (vowel):
  cvc    like kox or zop (2,205 names)
  cvcv   like kova or zumi (11,025 names)
  ccvc   like blip or snap (46,305 names)

Examples:
  bun search.ts                          all two-letter .com names
  bun search.ts --tlds xyz,in,app,dev    several TLDs
  bun search.ts --length 3 --limit 500   500 three-letter names
  bun search.ts --pattern cvc            pronounceable three-letter names
  bun search.ts --pattern ccvc           your own consonant/vowel shape
  bun search.ts --length 4 --from mmmm   start halfway through four letters
  bun search.ts --pattern words          four-letter dictionary words
  bun search.ts --pattern words --words mine.txt --tlds xyz,in
  bun search.ts --list-tlds              see what --tlds accepts

Results are appended to ${RESULTS_FILE} in the current folder, and reruns skip
names already answered. "no record" does not mean you can buy it: the name may be
reserved (common for two letters) or premium, so confirm with a registrar.
TLDs without RDAP are skipped. TLDs on different RDAP servers run in parallel.`;

const positiveInt = (flag: string, value: string) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new UsageError(`--${flag} must be a positive integer`);
  return n;
};

export const readFlags = (argv: string[]) => {
  return parseArgs({
    args: argv,
    options: {
      words: { type: 'string' },
      from: { type: 'string' },
      length: { type: 'string' },
      pattern: { type: 'string', default: 'all' },
      tlds: { type: 'string', default: 'com' },
      delay: { type: 'string', default: '400' },
      limit: { type: 'string' },
      'no-save': { type: 'boolean' },
      'list-tlds': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  }).values;
};

// Checks the flags of a scan and fills in the defaults.
export const scanOptions = (values: ReturnType<typeof readFlags>) => {
  const pattern = findPattern(values.pattern);
  if (!pattern)
    throw new UsageError(
      `--pattern must be one of: ${Object.keys(PATTERNS).join(', ')}, or a mix of c and v like ccvc`,
    );
  if (values.length && !pattern.sized) {
    const sized = Object.keys(PATTERNS).filter((name) => PATTERNS[name]?.sized);
    throw new UsageError(
      `--length does not apply to --pattern ${values.pattern}, which has a fixed shape. ` +
        `Remove --length, or use one of these patterns: ${sized.join(', ')}`,
    );
  }
  if (values.words && values.pattern !== 'words')
    throw new UsageError('--words needs --pattern words');

  const length = positiveInt('length', values.length ?? '2');
  return {
    pattern,
    length,
    // The system dictionary is huge, so it defaults to four letters; your own list is used whole.
    wordList: values.pattern === 'words' ? (values.words ?? DICTIONARY) : undefined,
    wordLength: values.length ? length : values.words ? undefined : 4,
    delayMs: positiveInt('delay', values.delay),
    limit: values.limit ? positiveInt('limit', values.limit) : Infinity,
    save: !values['no-save'],
    from: values.from?.toLowerCase() ?? '',
    tlds: [
      ...new Set(values.tlds.split(',').map((t) => t.trim().replace(/^\./, '').toLowerCase())),
    ],
  };
};
