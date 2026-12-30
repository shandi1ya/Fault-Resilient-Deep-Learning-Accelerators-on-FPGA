import { test } from "node:test";
import { strict as assert } from "node:assert";
import { seed, mergeSeed } from "../app/seed";
import { empty, fields, kinds, safeURL, states } from "../app/model";

test("Starter entries have valid relationships and statuses", () => {
  const ids = new Set(seed.map((e) => e.id));
  assert.equal(seed.length, ids.size);
  for (const e of seed) {
    assert.ok(states[e.kind].includes(e.status));
    if (e.fields.related) assert.ok(ids.has(e.fields.related), e.id);
    if (e.fields.url) assert.ok(safeURL(e.fields.url));
    assert.ok(
      Object.keys(e.fields).every((k) =>
        fields[e.kind].some((f) => f[0] === k),
      ),
    );
  }
  for (const k of kinds) assert.equal(empty(k).kind, k);
});
test("A revision supersedes the starter entry without losing the original", () => {
  const entry = { ...seed[0], title: "Changed", version: 1, archived: true };
  const extra = { ...empty("note"), id: "own-note", title: "New" };
  const result = mergeSeed([entry, extra]);
  assert.equal(result.length, seed.length + 1);
  assert.equal(result.filter((x) => x.id === entry.id).length, 1);
  assert.equal(result.find((x) => x.id === entry.id)?.archived, true);
  assert.notEqual(entry.title, seed[0].title);
  assert.ok(result.includes(extra));
});
test("Materials accept web addresses and reject executable URLs", () => {
  assert.equal(safeURL("javascript:alert(1)"), "");
  assert.equal(safeURL("data:text/html,hello"), "");
  assert.equal(
    safeURL("https://example.org/paper"),
    "https://example.org/paper",
  );
});
test("Each semester has a roadmap and no experiment claims measured results", () => {
  for (const semester of ["Semester 6", "Semester 7"])
    assert.ok(
      seed.some(
        (e) => e.kind === "milestone" && e.fields.semester === semester,
      ),
    );
  for (const e of seed.filter((e) => e.kind === "experiment"))
    assert.ok(!e.fields.results);
});
