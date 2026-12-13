import React, { useEffect, useState as state, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  Share2,
  Download,
  GitMerge,
  GitPullRequest,
  FolderGit2,
  ChartNoAxesColumn,
  FileCode2,
  Search,
  SlidersHorizontal,
  PenLine,
  Copy,
  X,
  ChevronRight,
  Printer,
  FileText,
  CalendarDays,
  BookOpen,
  ShieldCheck,
  Code2,
  RotateCcw,
} from "lucide-react";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
import Field from "./Field";
import {
  account,
  demo,
  fields,
  date,
  parse,
  share,
  search,
  pull,
  resume,
} from "./model";
const unique = (xs) => [...new Set(xs)];
const color = (t) =>
  ({
    TypeScript: "#3674d2",
    JavaScript: "#f3b711",
    Python: "#318d76",
    Go: "#2bb6c5",
    Java: "#de683a",
    CSS: "#b275ca",
    YAML: "#ce5994",
    Markdown: "#8491a6",
  })[t] || "#7769bc";
const label = ["Title", "Problem", "Change", "Outcome"];
function Tag({ text }) {
  return (
    <span className="tag">
      <i style={{ background: color(text) }} />
      {text}
    </span>
  );
}
function Dialog({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function Import({ load, reset }) {
  const [username, set] = state(""),
    [items, list] = state([]),
    [ids, choose] = state([]),
    [error, warn] = state(""),
    [busy, wait] = state(false);
  const user = username.trim().replace(/^@/, "");
  async function run(e) {
    e.preventDefault();
    wait(true);
    warn("");
    try {
      if (items.length)
        load(user, await Promise.all(ids.map((id) => pull(user, id))));
      else {
        const hits = await search(user);
        list(hits);
        choose(hits.slice(0, 3).map((h) => h.id));
      }
    } catch (e) {
      warn(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <form onSubmit={run}>
      <p>
        Choose up to six merged pull requests to tell your story. Only public
        GitHub data is used.
      </p>
      <label>
        GitHub username
        <input
          required
          autoFocus
          value={username}
          placeholder="e.g. vjymisal0"
          disabled={busy}
          onChange={(e) => {
            set(e.target.value);
            list([]);
            choose([]);
            warn("");
          }}
        />
      </label>
      {items.length > 0 && (
        <>
          <small>Recent activity · {ids.length}/6 selected</small>
          <div className="picker">
            {items.map((d) => (
              <label key={d.id}>
                <input
                  type="checkbox"
                  checked={ids.includes(d.id)}
                  disabled={busy || (!ids.includes(d.id) && ids.length === 6)}
                  onChange={(e) =>
                    choose(
                      e.target.checked
                        ? [...ids, d.id]
                        : ids.filter((x) => x !== d.id),
                    )
                  }
                />
                <div>
                  <code>{d.id}</code>
                  <br />
                  {d.title}
                </div>
              </label>
            ))}
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="row actions">
        <button type="button" onClick={reset} disabled={busy}>
          View sample
        </button>
        <button
          className="solid"
          disabled={
            busy || !username.trim() || (items.length > 0 && !ids.length)
          }
        >
          {busy
            ? "Reading GitHub…"
            : items.length
              ? "Build portfolio"
              : "Find contributions"}
          <ArrowRight />
        </button>
      </div>
    </form>
  );
}
function Edit({ item, save }) {
  const [draft, set] = state(
    Object.fromEntries(fields.map((f) => [f, item[f]])),
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(draft);
      }}
    >
      <p>
        Your changes stay on this device until you share this case study. Keep
        private details out of the story.
      </p>
      {fields.map((f, i) => (
        <label key={f}>
          {label[i]}
          <textarea
            aria-label={label[i]}
            value={draft[f]}
            rows={i ? 3 : 2}
            required
            maxLength={i ? 180 * 3 : 180}
            onChange={(e) => set({ ...draft, [f]: e.target.value })}
          />
        </label>
      ))}
      <div className="row actions">
        <button type="button" onClick={() => save(null)}>
          <RotateCcw />
          Reset
        </button>
        <button
          className="solid"
          disabled={Object.values(draft).some((s) => !s.trim())}
        >
          Save story
        </button>
      </div>
    </form>
  );
}
function Evidence({ d, user }) {
  const [status, show] = state("");
  return (
    <div className="evidence">
      <p>Original pull request</p>
      <a href={d.url} target="_blank" rel="noreferrer">
        {d.title} <ArrowUpRight />
      </a>
      <div className="metrics">
        {[
          [d.commits, "Commits"],
          [d.count, "Files"],
          ["+" + d.additions, "Added"],
          ["−" + d.deletions, "Removed"],
        ].map(([n, t]) => (
          <div key={t}>
            <strong>{n}</strong>
            {t}
          </div>
        ))}
      </div>
      <div className="row">
        <small>
          Changed files · {d.files.length} of {d.count}
        </small>
        <a href={d.url + "/files"} target="_blank" rel="noreferrer">
          Diff <ArrowUpRight />
        </a>
      </div>
      <div className="paths">
        {d.files.map((x) => (
          <code key={x}>{x}</code>
        ))}
      </div>
      <button
        disabled={status === "Checking…"}
        onClick={async () => {
          show("Checking…");
          try {
            const r = await pull(user, d.id, true);
            show(
              r.merged === d.merged
                ? "GitHub confirms the author and merge date."
                : "Merge date differs from this snapshot.",
            );
          } catch (e) {
            show(e.message);
          }
        }}
      >
        <ShieldCheck />
        Check on GitHub
      </button>
      <p role="status">{status}</p>
    </div>
  );
}
function read(user) {
  try {
    return JSON.parse(localStorage.getItem("proof:" + user) || "{}") || {};
  } catch {
    return {};
  }
}
function App() {
  const [user, U] = state(account),
    [rows, R] = state(demo),
    [selected, S] = state(demo[0].id),
    [tab, T] = state("Case study"),
    [view, V] = state("Contributions"),
    [query, Q] = state(""),
    [tag, F] = state(""),
    [modal, M] = state(""),
    [notes, N] = state(() => read(account)),
    [message, A] = state(""),
    [warning, W] = state(""),
    [loading, L] = state(false);
  const timer = useRef(),
    generation = useRef(0),
    detail = useRef();
  function notify(s) {
    clearTimeout(timer.current);
    A(s);
    timer.current = setTimeout(() => A(""), 3200);
  }
  function load(u, list, sel, note, shared = false) {
    generation.current++;
    U(u);
    R(list);
    S(list.find((d) => d.id === sel)?.id || list[0].id);
    N(shared ? (note ? { [sel]: { ...note, shared: true } } : {}) : read(u));
    Q("");
    F("");
    V("Contributions");
    M("");
    T("Case study");
    W("");
    L(false);
    if (!shared) history.replaceState(null, "", location.pathname);
  }
  useEffect(() => {
    async function open() {
      const key = ++generation.current;
      L(true);
      try {
        const { user, ids, selected, note } = parse(location.hash);
        const list = ids.length
          ? await Promise.all(ids.map((id) => pull(user, id)))
          : user === account
            ? demo
            : null;
        if (!list) throw Error("No contributions specified.");
        if (key === generation.current)
          load(user, list, selected, note, !!location.hash);
      } catch (e) {
        if (key === generation.current) {
          L(false);
          W(
            "Unable to open this portfolio. " +
              e.message +
              " Showing the sample instead.",
          );
          U(account);
          R(demo);
          S(demo[0].id);
          V("Contributions");
          T("Case study");
          N({});
          Q("");
          F("");
        }
      }
    }
    open();
    window.addEventListener("hashchange", open);
    return () => {
      window.removeEventListener("hashchange", open);
      generation.current++;
    };
  }, []);
  const isSample = rows === demo,
    name = user.toLowerCase() === account ? "Vijay Misal" : user;
  useEffect(() => {
    document.title = name + " • ProofStack";
  }, [name]);
  const languages = unique(rows.flatMap((d) => d.tags)),
    repos = unique(rows.map((d) => d.repo)),
    months = unique(rows.map((d) => d.merged.slice(0, 7)))
      .sort()
      .reverse();
  const stories = rows.map((d) => ({ ...d, ...notes[d.id] }));
  const shown = stories.filter(
    (d) =>
      (!tag || d.tags.includes(tag)) &&
      [d.headline, d.title, d.num, d.repo, ...d.tags]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const d = shown.find((d) => d.id === selected) || shown[0] || stories[0];
  function select(x) {
    S(x.id);
    T("Case study");
    if (innerWidth <= 760)
      requestAnimationFrame(() =>
        detail.current?.scrollIntoView({ behavior: "smooth" }),
      );
  }
  function pick(x) {
    V("Contributions");
    Q("");
    F("");
    select(x);
  }
  function save(value) {
    let local = read(user);
    if (value) local[d.id] = value;
    else delete local[d.id];
    try {
      localStorage.setItem("proof:" + user, JSON.stringify(local));
      notify(value ? "Story saved on this device" : "Original story restored");
    } catch {
      notify("Storage unavailable. Changes last for this session.");
    }
    N({ ...notes, [d.id]: value });
    M("");
  }
  function download() {
    const href = URL.createObjectURL(
      new Blob([resume(user, shown)], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = user + "-contributions.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 3000);
  }
  const link = share(location.href, user, rows, d, notes[d.id]);
  const tabs = ["Contributions", "Timeline", "Skills"];
  const tile = (x) => (
    <button
      className={"tile " + (x.id === d.id ? "active" : "")}
      key={x.id}
      onClick={() => select(x)}
      aria-pressed={x.id === d.id}
    >
      <span className="repo">
        <GitMerge />
        {x.repo}
        <code>#{x.num}</code>
      </span>
      <strong>{x.headline}</strong>
      <span className="meta">
        <Tag text={x.tags[0]} />
        <span>{date(x.merged)}</span>
      </span>
    </button>
  );
  return (
    <>
      <header>
        <div className="wrap row">
          <button className="brand" onClick={() => load(account, demo)}>
            <img alt="" src="/mark.svg" />
            ProofStack
          </button>
          <nav>
            <button aria-label="Share" onClick={() => M("Share portfolio")}>
              <Share2 />
              <span>Share</span>
            </button>
            <button
              aria-label="Export"
              onClick={() => M("Export résumé")}
              disabled={!shown.length}
            >
              <Download />
              <span>Export</span>
            </button>
            <button className="solid" onClick={() => M("Build your portfolio")}>
              <Plus />
              Build yours
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        {warning && <p role="alert">{warning}</p>}
        {loading ? (
          <h2 role="status">Reading public pull requests…</h2>
        ) : (
          <>
            <section className="hero">
              <Field rows={rows} onDay={pick} />
              <div className="bio">
                <small>
                  <i />
                  {isSample ? "Featured portfolio" : "Open source portfolio"}
                </small>
                <h1>{name}</h1>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={"https://github.com/" + user}
                >
                  @{user}
                  <ArrowUpRight />
                </a>
                <div className="stats">
                  {[
                    [GitMerge, rows.length, "Merged PRs"],
                    [FolderGit2, repos.length, "Repositories"],
                    [Code2, languages.length, "File types"],
                  ].map(([Icon, n, t], i) => (
                    <button
                      key={t}
                      onClick={() => {
                        V(tabs[[1, 0, 2][i]]);
                        Q("");
                        F("");
                      }}
                    >
                      <Icon />
                      <b>{n}</b> {t}
                    </button>
                  ))}
                </div>
              </div>
              <span className="legend">
                <i /> Merge days · {months.at(-1).replace("-", ".")} –{" "}
                {months[0].replace("-", ".")}
              </span>
            </section>
            <div className="tabs">
              {tabs.map((t, i) => {
                const Icon = [GitPullRequest, CalendarDays, ChartNoAxesColumn][
                  i
                ];
                return (
                  <button
                    key={t}
                    aria-pressed={view === t}
                    onClick={() => {
                      V(t);
                      F("");
                      Q("");
                    }}
                  >
                    <Icon />
                    {t}
                  </button>
                );
              })}
            </div>
            {view === "Skills" ? (
              <section className="card skills">
                <h2>Skills in context</h2>
                <p>
                  Each bar counts pull requests that touched this file type.
                  Select one to see the work.
                </p>
                {languages
                  .map((t) => [
                    t,
                    rows.filter((r) => r.tags.includes(t)).length,
                  ])
                  .sort((a, b) => b[1] - a[1])
                  .map(([t, n]) => (
                    <button
                      key={t}
                      onClick={() => {
                        V("Contributions");
                        F(t);
                      }}
                    >
                      <Tag text={t} />
                      <span>
                        <i
                          style={{
                            width: (100 * n) / rows.length + "%",
                            background: color(t),
                          }}
                        />
                      </span>
                      <b>{n}</b>
                      <ChevronRight />
                    </button>
                  ))}
              </section>
            ) : (
              <div className="grid">
                <div className="rail">
                  <div className="controls">
                    <label className="search">
                      <Search />
                      <input
                        aria-label="Search contributions"
                        placeholder="Search contributions"
                        value={query}
                        onChange={(e) => Q(e.target.value)}
                      />
                    </label>
                    <label className={"filter " + (tag ? "chosen" : "")}>
                      <SlidersHorizontal />
                      <select
                        aria-label="Filter file type"
                        value={tag}
                        onChange={(e) => F(e.target.value)}
                      >
                        <option value="">All types</option>
                        {languages.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {tag && (
                    <button className="clear" onClick={() => F("")}>
                      {tag}
                      <X />
                    </button>
                  )}
                  <div className="tiles">
                    {view === "Timeline"
                      ? months.map((m) => {
                          const subset = shown.filter((x) =>
                            x.merged.startsWith(m),
                          );
                          return subset.length ? (
                            <div key={m}>
                              <small>
                                {new Date(m + "-02").toLocaleDateString("en", {
                                  month: "long",
                                  year: "numeric",
                                })}{" "}
                                · {subset.length}
                              </small>
                              {subset.map(tile)}
                            </div>
                          ) : null;
                        })
                      : shown.map(tile)}
                  </div>
                </div>
                {shown.length ? (
                  <article className="card" ref={detail}>
                    <div className="row lead">
                      <span className="chip">
                        <GitMerge />
                        Merged
                      </span>
                      <code>
                        {d.repo} #{d.num}
                      </code>
                      <button
                        className="icon"
                        aria-label="Edit story"
                        title="Edit story"
                        onClick={() => M("Edit story")}
                      >
                        <PenLine />
                      </button>
                    </div>
                    <h2>{d.headline}</h2>
                    <div className="meta">
                      {d.tags.map((t) => (
                        <Tag key={t} text={t} />
                      ))}
                      <span>{date(d.merged)}</span>
                    </div>
                    <div className="tabs inner">
                      {["Case study", "Evidence"].map((t, i) => (
                        <button
                          key={t}
                          aria-pressed={tab === t}
                          onClick={() => T(t)}
                        >
                          {i ? <FileCode2 /> : <BookOpen />}
                          {t}
                        </button>
                      ))}
                    </div>
                    {tab === "Evidence" ? (
                      <Evidence key={d.id} d={d} user={user} />
                    ) : (
                      <div className="story">
                        {fields.slice(1).map((s, i) => (
                          <section key={s}>
                            <small>0{i + 1}</small>
                            <div>
                              <h3>{label[i + 1]}</h3>
                              <p>{d[s]}</p>
                            </div>
                          </section>
                        ))}
                        <div className="row foot">
                          <span>
                            {notes[d.id]?.shared
                              ? "Shared edit"
                              : notes[d.id]
                                ? "Local edit"
                                : demo.some((x) => x.url === d.url)
                                  ? "Curated summary"
                                  : "Generated draft"}{" "}
                            · {d.count} files
                          </span>
                          <a href={d.url} target="_blank" rel="noreferrer">
                            View pull request <ArrowUpRight />
                          </a>
                        </div>
                      </div>
                    )}
                  </article>
                ) : (
                  <div className="card">
                    <h2>No matches</h2>
                    <p>Try a repository, title or file type.</p>
                    <button
                      onClick={() => {
                        Q("");
                        F("");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            )}
            <footer className="row">
              <span>
                {isSample
                  ? "Selected public merges · Snapshot 13 Dec 2026"
                  : "Public GitHub data · Up to 100 files per PR"}
                <br />
                Summaries are editable. Check the linked source for attribution.
              </span>
              <a
                href="https://github.com/vjymisal0/proofstack"
                target="_blank"
                rel="noreferrer"
              >
                Source code <ArrowUpRight />
              </a>
            </footer>
          </>
        )}
      </main>
      {modal && (
        <Dialog title={modal} close={() => M("")}>
          {modal === "Build your portfolio" ? (
            <Import load={load} reset={() => load(account, demo)} />
          ) : modal === "Edit story" ? (
            <Edit item={d} save={save} />
          ) : modal === "Share portfolio" ? (
            <>
              <p>
                This link opens all {rows.length} contributions at{" "}
                <b>
                  {d.repo} #{d.num}
                </b>
                .{" "}
                {notes[d.id]
                  ? "It includes your selected story text. Other local edits stay private."
                  : "Local edits to other stories stay private."}{" "}
                Anyone with the link can read it.
              </p>
              <label>
                Portfolio link
                <input
                  aria-label="Portfolio link"
                  readOnly
                  value={link}
                  onFocus={(e) => e.target.select()}
                />
              </label>
              <button
                className="solid"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(link);
                    notify("Portfolio link copied");
                    M("");
                  } catch {
                    notify("Select the link and copy it manually");
                  }
                }}
              >
                <Copy />
                Copy link
              </button>
            </>
          ) : (
            <>
              <p>
                Export {shown.length} matching contributions for @{user},
                including your edits and source links. Narrow your selection
                with search or a file type filter.
              </p>
              <button onClick={download}>
                <FileText />
                Download text
              </button>{" "}
              <button
                className="solid"
                onClick={() => {
                  M("");
                  setTimeout(() => window.print(), 150);
                }}
              >
                <Printer />
                Print / PDF
              </button>
            </>
          )}
        </Dialog>
      )}
      {message && <aside role="status">{message}</aside>}
      <div className="print">
        <h1>{name}</h1>
        <p>Open source contributions · github.com/{user}</p>
        {shown.map((x) => (
          <section key={x.id}>
            <h3>
              {x.repo} · {date(x.merged)}
            </h3>
            <b>{x.headline}</b>
            <p>{x.result}</p>
            <a href={x.url}>{x.url}</a>
          </section>
        ))}
      </div>
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
