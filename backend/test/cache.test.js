import test from "node:test";
import assert from "node:assert/strict";
import { TtlCache } from "../src/utils/cache.js";

test("TtlCache evicts least recently used entry when over maxEntries", () => {
  const cache = new TtlCache(60, 2);
  cache.set("a", 1);
  cache.set("b", 2);
  assert.equal(cache.get("a"), 1);
  cache.set("c", 3);
  assert.equal(cache.get("b"), undefined);
  assert.equal(cache.get("a"), 1);
  assert.equal(cache.get("c"), 3);
});

test("TtlCache coalesces concurrent wrap() calls into one loader run", async () => {
  const cache = new TtlCache(60, 10);
  let calls = 0;
  const loader = async () => {
    calls++;
    await new Promise((r) => setTimeout(r, 15));
    return "value";
  };
  const results = await Promise.all([
    cache.wrap("k", loader),
    cache.wrap("k", loader),
    cache.wrap("k", loader),
  ]);
  assert.equal(calls, 1);
  assert.deepEqual(results, ["value", "value", "value"]);
});

test("TtlCache clears inflight entry after loader failure so retries succeed", async () => {
  const cache = new TtlCache(60, 10);
  let calls = 0;
  await assert.rejects(
    () =>
      cache.wrap("err", async () => {
        calls++;
        throw new Error("boom");
      }),
    /boom/
  );
  const recovered = await cache.wrap("err", async () => {
    calls++;
    return 42;
  });
  assert.equal(calls, 2);
  assert.equal(recovered, 42);
});
