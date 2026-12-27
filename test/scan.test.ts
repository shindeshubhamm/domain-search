import { expect, test } from "bun:test";
import { candidates, describe } from "../src/scan";

const domains = (options: { from?: string; limit?: number; checked?: string[] }) =>
  [
    ...candidates(["aa", "ab", "ac", "ad"], "xyz", {
      from: options.from ?? "",
      limit: options.limit ?? Infinity,
      checked: new Set(options.checked),
    }),
  ].map((c) => c.domain);

test("--from includes the starting name", () => {
  expect(domains({ from: "ac" })).toEqual(["ac.xyz", "ad.xyz"]);
});

test("skipped names do not count toward the limit", () => {
  expect(domains({ from: "ab", limit: 2, checked: ["ab.xyz"] })).toEqual(["ac.xyz", "ad.xyz"]);
});

test("taken names are not printed", () => {
  expect(describe("ab", "ab.xyz", "taken")).toBeUndefined();
  expect(describe("ab", "ab.xyz", "no_record")).toBe("ab.xyz -> no record (may be reserved)");
  expect(describe("abc", "abc.xyz", "no_record")).toBe("abc.xyz -> no record");
});
