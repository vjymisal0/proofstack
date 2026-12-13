import test from "node:test";
import assert from "node:assert/strict";
import {
  demo,
  account,
  parse,
  share,
  resume,
  fields,
  validUser,
  validID,
  makeStory,
  pull,
  search,
} from "../src/model.js";
test("sample has twelve unique, dated merges and complete evidence", () => {
  assert.equal(new Set(demo.map((p) => p.id)).size, 12);
  for (const d of demo) {
    assert.ok(validID(d.id));
    assert.equal(d.files.length, d.count);
    assert.ok(
      d.merged.endsWith("Z") && d.tags.length && fields.every((k) => d[k]),
    );
  }
  assert.deepEqual(demo[0].tags, ["TypeScript"]);
});
test("usernames and paths stay within their intended segments", () => {
  for (const u of ["xx/yy", "-a", "aa-", "x".repeat(40), "me@x.com", ""])
    assert.ok(!validUser(u));
  for (const id of [
    "u/r/0",
    "u/../1",
    "u/./1",
    "u/r/1?b",
    "u/repo/2/3",
    "u/r/-2",
  ])
    assert.ok(!validID(id));
  assert.throws(() => parse("#set=" + Array(7).fill("u/r/1").join(",")));
  assert.throws(() => parse("#note=%5B1%5D"));
});
test("only the selected narrative travels with the portfolio link", () => {
  const d = demo[2],
    note = { ...d, headline: "Why? A&B #1 — café" };
  const hash = new URL(
    share("https://example.com/#old", account, demo.slice(1, 4), d, note),
  ).hash;
  const result = parse(hash);
  assert.equal(result.selected, d.id);
  assert.equal(result.note.headline, note.headline);
  assert.equal(result.note.files, undefined);
  assert.deepEqual(
    result.ids,
    demo.slice(1, 4).map((p) => p.id),
  );
  assert.equal(
    parse(new URL(share("https://example.com", account, demo, d)).hash).ids
      .length,
    0,
  );
});
test("a résumé respects the selection and keeps the original URL", () => {
  const output = resume(account, [demo[0]]);
  assert.ok(output.includes(demo[0].url) && !output.includes(demo[1].url));
});
const pr = {
  title: "fix(ui): keep focus",
  user: { login: "test" },
  merged_at: demo[0].merged,
  html_url: "https://github.com/acme/ui/pull/1",
  commits: 1,
  base: { ref: "main" },
  changed_files: 2,
};
test("a narrative cannot establish authorship or a merge", () => {
  for (const item of [
    { ...pr, merged_at: null },
    { ...pr, user: { login: "other" } },
    { ...pr, html_url: demo[0].url },
  ]) {
    assert.throws(() => makeStory(item, [], "test", "acme/ui/1"));
  }
  const data = makeStory(
    pr,
    [{ filename: "view.vue" }, { filename: "test.ts" }],
    "TEST",
    "acme/ui/1",
  );
  assert.deepEqual(data.tags, ["Vue", "TypeScript"]);
  assert.equal(data.headline, "keep focus");
});
test("sample survives upstream rate limits and empty profiles", async (t) => {
  const fn = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("", { status: 429 }),
  );
  assert.equal((await pull(account, demo[0].id)).id, demo[0].id);
  assert.equal(fn.mock.callCount(), 0);
  await assert.rejects(search("alex"), /limited/);
  fn.mock.mockImplementation(async () => Response.json({ items: [] }));
  await assert.rejects(search("alex"), /No public/);
});
