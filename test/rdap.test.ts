import { expect, spyOn, test } from "bun:test";
import { checkDomain, groupByServer } from "../src/rdap";

// Answers with the given statuses in turn and records each wait.
function fake(...statuses: number[]) {
  const waits: number[] = [];
  return {
    waits,
    fetch: async () => new Response(null, { status: statuses.shift() ?? 500 }),
    sleep: async (ms: number) => void waits.push(ms),
  };
}

const check = (deps: ReturnType<typeof fake>) => checkDomain("https://rdap.test/", "ab.xyz", deps);

test("maps the status codes", async () => {
  expect(await check(fake(404))).toBe("no_record");
  expect(await check(fake(200))).toBe("taken");
  expect(await check(fake(403))).toBe("error_403");
});

test("retries after a rate limit with a growing wait", async () => {
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  const deps = fake(429, 429, 404);
  expect(await check(deps)).toBe("no_record");
  expect(deps.waits).toEqual([2000, 4000]);
  warn.mockRestore();
});

test("gives up after five attempts", async () => {
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  const deps = fake(429, 429, 429, 429, 429);
  expect(await check(deps)).toBe("failed");
  expect(deps.waits).toHaveLength(4);
  warn.mockRestore();
});

test("groups TLDs by server", () => {
  const servers = new Map([
    ["app", "https://google.test/rdap/"],
    ["dev", "https://google.test/rdap/"],
    ["xyz", "https://central.test/xyz/"],
  ]);
  const { groups, unknown } = groupByServer(["app", "xyz", "dev", "co"], servers);
  expect(groups.map((g) => g.map(([tld]) => tld))).toEqual([["app", "dev"], ["xyz"]]);
  expect(unknown).toEqual(["co"]);
});
