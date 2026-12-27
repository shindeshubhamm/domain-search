import { CliError } from './errors';

const BOOTSTRAP_URL = 'https://data.iana.org/rdap/dns.json';
const MAX_ATTEMPTS = 5;
// Working RDAP servers that IANA's list leaves out.
const EXTRA_SERVERS: [tld: string, base: string][] = [
  ['de', 'https://rdap.denic.de/'],
  ['io', 'https://rdap.identitydigital.services/rdap/'],
  ['me', 'https://rdap.identitydigital.services/rdap/'],
];

// IANA publishes which RDAP server is responsible for each TLD.
export const loadRdapServers = async () => {
  const res = await fetch(BOOTSTRAP_URL, { signal: AbortSignal.timeout(10_000) }).catch(
    (error: Error) => {
      throw new CliError(`could not reach IANA for the list of RDAP servers: ${error.message}`);
    },
  );
  if (!res.ok) throw new CliError(`IANA returned HTTP ${res.status} for the list of RDAP servers`);
  const { services } = (await res.json()) as { services: [string[], string[]][] };
  const listed = services.flatMap(([zones, [url]]) =>
    url ? zones.map((z): [string, string] => [z, url]) : [],
  );
  // IANA comes last so that it wins if it starts listing one of the extras.
  return new Map([...EXTRA_SERVERS, ...listed]);
};

type Deps = {
  fetch?: (url: URL, init: RequestInit) => Promise<Response>;
  sleep?: (ms: number) => Promise<unknown>;
};

export const checkDomain = async (base: string, domain: string, deps: Deps = {}) => {
  const { fetch: request = fetch, sleep = Bun.sleep } = deps;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let wait = 2 ** attempt * 1000;
    try {
      const res = await request(new URL(`domain/${domain}`, base), {
        signal: AbortSignal.timeout(10_000),
      });
      if (res.status === 404) return 'no_record';
      if (res.status === 200) return 'taken';
      if (res.status !== 429 && res.status < 500) return `error_${res.status}`;
      const retryAfter = Number(res.headers.get('retry-after'));
      if (retryAfter > 0) wait = retryAfter * 1000;
      console.warn(`${domain}: HTTP ${res.status}, retrying in ${wait / 1000}s`);
    } catch (err) {
      console.warn(`${domain}: ${(err as Error).message}, retrying in ${wait / 1000}s`);
    }
    if (attempt < MAX_ATTEMPTS) await sleep(wait);
  }
  return 'failed';
};

export type Target = [tld: string, base: string];

// Rate limits belong to the server, so TLDs sharing one must be scanned one at a time.
export const groupByServer = (tlds: string[], servers: Map<string, string>) => {
  const groups = new Map<string, Target[]>();
  const unknown: string[] = [];
  for (const tld of tlds) {
    const base = servers.get(tld);
    if (!base) {
      unknown.push(tld);
      continue;
    }
    const { host } = new URL(base);
    groups.set(host, [...(groups.get(host) ?? []), [tld, base]]);
  }
  return { groups: [...groups.values()], unknown };
};
