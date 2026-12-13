import sample from "./sample.json" with { type: "json" };
export const account = "vjymisal0";
export const validUser = (s) =>
  /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(s);
const languages = {
  tsx: "TypeScript",
  ts: "TypeScript",
  jsx: "JavaScript",
  js: "JavaScript",
  mjs: "JavaScript",
  py: "Python",
  go: "Go",
  rs: "Rust",
  rb: "Ruby",
  java: "Java",
  cs: "C#",
  cpp: "C++",
  c: "C",
  php: "PHP",
  css: "CSS",
  html: "HTML",
  swift: "Swift",
  kt: "Kotlin",
  vue: "Vue",
  sql: "SQL",
  md: "Markdown",
  yaml: "YAML",
  yml: "YAML",
  sh: "Shell",
  dart: "Dart",
  ipynb: "Jupyter",
};
export function enrich(d) {
  const [owner, repo, , num] = d.url.split("/").slice(3);
  const counts = new Map();
  for (const path of d.files) {
    const lang = languages[path.split(".").pop().toLowerCase()];
    if (typeof lang === "string") counts.set(lang, (counts.get(lang) || 0) + 1);
  }
  const tags = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a));
  if (!tags.length) tags.push("Other");
  return {
    ...d,
    repo: owner + "/" + repo,
    num,
    id: owner + "/" + repo + "/" + num,
    tags,
  };
}
export const demo = sample
  .map(enrich)
  .sort((a, b) => Number(b.num === "130607") - Number(a.num === "130607"));
export const fields = ["headline", "problem", "change", "result"];
export const date = (s) =>
  new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
export const validID = (s) =>
  /^[\w-]{1,100}\/[\w.-]{1,100}\/[1-9]\d{0,10}$/.test(s) &&
  ![".", ".."].includes(s.split("/")[1]);
export function parse(hash) {
  const p = new URLSearchParams(hash.slice(1)),
    user = p.get("u") || account,
    ids = p.get("set")?.split(",") || [];
  if (
    !validUser(user) ||
    ids.length > 6 ||
    !ids.every(validID) ||
    new Set(ids).size !== ids.length
  )
    throw Error("Invalid portfolio link.");
  const selected = p.get("open");
  let note = null;
  if (p.has("note")) {
    const a = JSON.parse(p.get("note"));
    if (
      !Array.isArray(a) ||
      a.length !== 4 ||
      a.some((s) => typeof s !== "string" || !s.trim() || s.length > 600)
    )
      throw Error("Unreadable story.");
    note = Object.fromEntries(fields.map((f, i) => [f, a[i]]));
  }
  return { user, ids, selected, note };
}
export function share(base, user, rows, item, note) {
  const p = new URLSearchParams({ u: user, open: item.id });
  if (rows !== demo) p.set("set", rows.map((d) => d.id).join(","));
  if (note) p.set("note", JSON.stringify(fields.map((f) => note[f])));
  return base.split("#")[0] + "#" + p;
}
async function api(path) {
  let res;
  try {
    res = await fetch("https://api.github.com/" + path, {
      credentials: "omit",
      signal: AbortSignal.timeout(14000),
    });
  } catch {
    throw Error(
      "GitHub is unreachable. Check the connection or try the sample.",
    );
  }
  if ([429, 403].includes(res.status))
    throw Error(
      "GitHub has limited public requests. Try the sample or come back later.",
    );
  if (!res.ok)
    throw Error(
      res.status === 422 || res.status === 404
        ? "No public match on GitHub. Check the username or pull request."
        : "GitHub could not complete that lookup. Please retry.",
    );
  return res.json();
}
export async function search(user) {
  if (!validUser(user)) throw Error("Enter a GitHub username without a URL.");
  const data = await api(
    "search/issues?q=" +
      encodeURIComponent("author:" + user + " is:public is:pr is:merged") +
      "&sort=updated&per_page=30",
  );
  const items = data.items
    .map((x) => ({
      title: x.title,
      id: x.html_url
        .split("/")
        .slice(3)
        .filter((_, i) => i !== 2)
        .join("/"),
    }))
    .filter((d) => validID(d.id));
  if (!items.length)
    throw Error("No public merged pull requests found for this account.");
  return items;
}
export function makeStory(pr, files, user, id) {
  if (
    !pr.merged_at ||
    pr.user?.login.toLowerCase() !== user.toLowerCase() ||
    pr.html_url.toLowerCase() !==
      "https://github.com/" + id.toLowerCase().replace(/\/(\d+)$/, "/pull/$1")
  )
    throw Error("GitHub did not confirm this author and merge.");
  const title = pr.title;
  const headline =
    title
      .replace(
        /^(fix|feat|docs|refactor|test|chore|ci|perf)(\([^)]*\))?!?:\s*/i,
        "",
      )
      .slice(0, 180) || title.slice(0, 180);
  const names = files.map((f) => f.filename);
  const focus =
    names.filter((s) => !/test|spec|lock\./i.test(s))[0] || names[0];
  const why = (pr.body || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .find(
      (s) =>
        /^(when |before |previously|the |users |currently |if |on |by default )/i.test(
          s,
        ) &&
        s.length > 28 &&
        s.length < 380 &&
        !/https?:|<|>/.test(s),
    );
  return enrich({
    title,
    headline,
    url: pr.html_url,
    merged: pr.merged_at,
    count: pr.changed_files,
    commits: pr.commits,
    additions: pr.additions,
    deletions: pr.deletions,
    files: names,
    problem:
      why ||
      "The work in " + id.split("/")[1] + " focused on “" + headline + "”.",
    change:
      headline +
      (focus ? " — changes include " + focus.split("/").pop() : "") +
      ".",
    result:
      pr.commits +
      " commit" +
      (pr.commits === 1 ? " was" : "s were") +
      " merged into " +
      pr.base.ref +
      " on " +
      date(pr.merged_at) +
      ".",
  });
}
export async function pull(user, id, live = false) {
  if (!validUser(user) || !validID(id)) throw Error("Invalid source.");
  const bundled = demo.find((d) => d.id === id && user === account);
  if (bundled && !live) return bundled;
  const path = "repos/" + id.replace(/\/(\d+)$/, "/pulls/$1");
  const pr = await api(path);
  const files = await api(path + "/files?per_page=100");
  return makeStory(pr, files, user, id);
}
export function resume(user, rows) {
  return [
    "Open source contributions • @" + user,
    "https://github.com/" + user,
    "",
    ...rows.map(
      (d) =>
        d.repo +
        " | " +
        d.tags.join(", ") +
        " | " +
        date(d.merged) +
        "\n• " +
        d.headline +
        ". " +
        d.result +
        "\n" +
        d.url +
        "\n",
    ),
  ].join("\n");
}
