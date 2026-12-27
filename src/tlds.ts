import { ALPHABET } from './patterns';
import { loadRdapServers } from './rdap';

// One table row per first letter, wrapped to the terminal width.
export const printSupportedTlds = async () => {
  let all: string[];
  try {
    all = [...(await loadRdapServers()).keys()].sort();
  } catch (err) {
    console.error(`Could not load the supported TLD list: ${(err as Error).message}`);
    process.exit(1);
  }
  // Internationalized TLDs (xn--...) work too, but are unreadable in a table.
  const tlds = all.filter((t) => !t.startsWith('xn--'));
  const width = Math.max(40, (process.stdout.columns || 80) - 8);
  const border = `+---+${'-'.repeat(width + 2)}+`;

  console.log(
    `Supported TLDs (${tlds.length}, plus ${all.length - tlds.length} internationalized):\n${border}`,
  );
  for (const letter of ALPHABET) {
    const lines: string[] = [];
    let line = '';
    for (const tld of tlds.filter((t) => t.startsWith(letter))) {
      if (line && line.length + tld.length + 1 > width) {
        lines.push(line);
        line = '';
      }
      line += line ? ` ${tld}` : tld;
    }
    if (!line) continue;
    lines.push(line);
    for (const [i, l] of lines.entries())
      console.log(`| ${i ? ' ' : letter} | ${l.padEnd(width)} |`);
    console.log(border);
  }
};
