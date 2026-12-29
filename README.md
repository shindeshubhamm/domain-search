# domainsearch

Finds short domains with no registration record, using RDAP. Needs [Bun](https://bun.sh).

```bash
bun install                  # only needed for type checking
bun search.ts --help         # every option and pattern
```

## Run without installing

With [Bun](https://bun.sh) installed:

```bash
bunx github:shindeshubhamm/domain-search --help
```

## Examples

```bash
bun search.ts --tlds xyz,in --length 3 --limit 500
bun search.ts --pattern cvc --tlds xyz
bun search.ts --pattern ccvc --tlds xyz   # any mix of c (consonant) and v (vowel)
bun search.ts --pattern words --from post --tlds xyz
bun search.ts --pattern words --words mine.txt --tlds xyz
bun search.ts --list-tlds
```

## Results

Each lookup is appended to `results.csv` in the current folder. Reruns skip names
that already have an answer. Delete the file, or pass `--no-save`, for a fresh check.

```bash
grep -E ',(no_record|unregistered)' results.csv
```

## "no record" is not "available"

A name with no record can be premium, reserved or blocked. Confirm with a
registrar.

Registries set their own limits and terms. Keep runs small and raise `--delay` if
you see `HTTP 429` warnings.

## Development

```bash
bun test
bun run typecheck
bun run check                # Biome: format, sort imports and lint, applying safe fixes
bun run lint                 # lint only
bun run format               # format only
```

| Path              | Contents                               |
| ----------------- | -------------------------------------- |
| `search.ts`       | entry point                            |
| `src/cli.ts`      | runs a scan                            |
| `src/options.ts`  | flags and help text                    |
| `src/patterns.ts` | name patterns and word lists           |
| `src/scan.ts`     | which names to check and what to print |
| `src/rdap.ts`     | registry servers, lookups and retries  |
| `src/results.ts`  | `results.csv`                          |
| `src/tlds.ts`     | the `--list-tlds` table                |
| `src/errors.ts`   | how errors are shown                   |

To add an RDAP server that IANA's list leaves out, edit `EXTRA_SERVERS` in `src/rdap.ts`.

Code conventions are in [AGENTS.md](AGENTS.md).
