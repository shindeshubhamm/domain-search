import { HELP, readFlags, scanOptions } from './options';
import { loadWords } from './patterns';
import type { Target } from './rdap';
import { checkDomain, groupByServer, loadRdapServers } from './rdap';
import { loadChecked, RESULTS_FILE, saveResult } from './results';
import { candidates, describe } from './scan';
import { printSupportedTlds } from './tlds';

export const main = async (argv: string[]) => {
  const flags = readFlags(argv);
  if (flags.help) return console.log(HELP);
  if (flags['list-tlds']) return printSupportedTlds();

  const options = scanOptions(flags);
  const { pattern, length, delayMs, save, tlds } = options;
  const words = options.wordList ? await loadWords(options.wordList, options.wordLength) : [];
  const servers = await loadRdapServers();
  const checked = save ? await loadChecked() : new Set<string>();
  const { groups, unknown } = groupByServer(tlds, servers);
  for (const tld of unknown) console.warn(`.${tld}: no known RDAP server, skipping`);

  let count = 0;
  const scanTld = async ([tld, base]: Target) => {
    const names = pattern.names({ length, words });
    for (const { name, domain } of candidates(names, tld, { ...options, checked })) {
      const status = await checkDomain(base, domain);
      count++;
      if (save) await saveResult(domain, status);
      const message = describe(name, domain, status);
      if (message) console.log(message);
      await Bun.sleep(delayMs);
    }
  };

  await Promise.all(
    groups.map(async (group) => {
      for (const target of group) await scanTld(target);
    }),
  );

  console.log(`Done. Checked ${count} domains${save ? `, results in ${RESULTS_FILE}` : ''}`);
};
