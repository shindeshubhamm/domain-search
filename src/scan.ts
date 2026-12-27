// The next names to look up for one TLD.
export function* candidates(
  names: Iterable<string>,
  tld: string,
  { from, limit, checked }: { from: string; limit: number; checked: Set<string> },
) {
  let count = 0;
  for (const name of names) {
    if (count >= limit) return;
    const domain = `${name}.${tld}`;
    if (name < from || checked.has(domain)) continue;
    count++;
    yield { name, domain };
  }
}

export const describe = (name: string, domain: string, status: string) => {
  if (status === 'taken') return undefined;
  if (status !== 'no_record') return `${domain} -> ${status}`;
  return `${domain} -> no record${name.length <= 2 ? ' (may be reserved)' : ''}`;
};
