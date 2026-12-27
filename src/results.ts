import { appendFile } from 'node:fs/promises';

export const RESULTS_FILE = 'results.csv'; // domain,status - also used to resume

export const loadChecked = async (path = RESULTS_FILE) => {
  const file = Bun.file(path);
  if (!(await file.exists())) return new Set<string>();
  const rows = (await file.text()).split('\n').map((line) => line.split(','));
  // Only final answers are skipped; errors and failures get checked again.
  // Older files say "unregistered" where newer ones say "no_record".
  const final = ['taken', 'no_record', 'unregistered'];
  return new Set(
    rows.flatMap(([domain, status]) => (domain && final.includes(status ?? '') ? [domain] : [])),
  );
};

export const saveResult = (domain: string, status: string, path = RESULTS_FILE) => {
  return appendFile(path, `${domain},${status}\n`);
};
