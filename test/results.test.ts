import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadChecked, saveResult } from "../src/results";

test("resume skips only final answers", async () => {
  const dir = await mkdtemp(join(tmpdir(), "domainsearch-"));
  const path = join(dir, "results.csv");
  for (const [domain, status] of [["a.xyz", "taken"], ["b.xyz", "no_record"], ["c.xyz", "unregistered"], ["d.xyz", "failed"], ["e.xyz", "error_403"]]) {
    await saveResult(domain!, status!, path);
  }
  expect([...(await loadChecked(path))]).toEqual(["a.xyz", "b.xyz", "c.xyz"]);
  await rm(dir, { recursive: true });
});
