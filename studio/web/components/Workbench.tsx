"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, getToken, setToken } from "@/lib/api";
import { formatPlace, parsePlace, tabAfterKey, TAB_GROUPS, titleOf, type Area, type Place, type View } from "@/lib/location";
import type { Me, OntologySummary, Template, UseCase } from "@/lib/types";
import AccessView from "./AccessView";
import AgentsView from "./AgentsView";
import ApplicationDesigner from "./ApplicationDesigner";
import DesignView from "./DesignView";
import OnboardingView from "./OnboardingView";
import OntologyView from "./OntologyView";
import ReleasesView from "./ReleasesView";
import RunsView from "./RunsView";
import StageOverview, { LABELS } from "./StageOverview";

type Status = "signed-out" | "loading" | "ready" | "unavailable";

export default function Workbench() {
  const [status, setStatus] = useState<Status>("loading");
  const [signInError, setSignInError] = useState("");
  const [me, setMe] = useState<Me | null>(null);
  const [useCases, setUseCases] = useState<UseCase[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<UseCase | null>(null);
  const [view, setView] = useState<View>("overview");
  const [ontology, setOntology] = useState<OntologySummary | null>(null);
  const [ontologyError, setOntologyError] = useState("");
  const [entity, setEntity] = useState<string | null>(null);
  const [creating, setCreating] = useState<Template[] | null>(null);
  const [createError, setCreateError] = useState("");
  const [theme, setTheme] = useState<"auto" | "light" | "dark">("auto");
  const [area, setArea] = useState<Area>("use-cases");
  const [navOpen, setNavOpen] = useState(false);  // the sidebar is a disclosure on narrow screens
  const [reviewing, setReviewing] = useState("");  // a use case a release approver opens by its identifier
  const [opening, setOpening] = useState(false);   // a use case was chosen and its detail has not arrived yet
  const [openError, setOpenError] = useState("");
  const [filter, setFilter] = useState("");
  const [showToken, setShowToken] = useState(false);
  const bar = useRef<HTMLElement | null>(null);
  // The address follows what is on screen. `placed` is false until the address the person arrived with has been
  // applied; `fromHistory` marks a change that came from Back or Forward, which must not add a history entry.
  const placed = useRef(false);
  const fromHistory = useRef(false);

  // The use case the person chose last. Answers that arrive for an earlier choice (a refresh started before they
  // clicked another use case) are dropped, so a late answer never puts another use case's detail on screen.
  const current = useRef<string | null>(null);

  const signOut = useCallback(() => {
    setToken(null); setMe(null); setUseCases([]); setSelected(null); setDetail(null); setOntology(null);
    current.current = null; setArea("use-cases"); setView("overview"); setReviewing(""); setOpenError(""); setFilter("");
    placed.current = false;
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
    setStatus("signed-out");
  }, []);

  // The workspace is always explicit: the platform answers for the one named here (or the identity's first one),
  // and every later call names it in its path.
  const load = useCallback(async (workspace?: string) => {
    try {
      const who = await api.me(workspace);
      setMe(who);
      setUseCases((await api.useCases(who.workspace.id)).items);
      setStatus("ready");
    } catch (e) {
      const code = (e as { status?: number }).status;
      if (code === 401) { setSignInError("Your token was refused."); signOut(); }
      else { setStatus("unavailable"); setSignInError((e as Error).message); }
    }
  }, [signOut]);

  // A link may name a workspace. If the platform does not let this identity into it, Studio opens the identity's
  // own workspace instead of failing.
  const start = useCallback(async () => {
    const wanted = parsePlace(window.location.search).workspace;
    if (!wanted) return load();
    try {
      const who = await api.me(wanted);
      setMe(who);
      setUseCases((await api.useCases(who.workspace.id)).items);
      setStatus("ready");
    } catch { await load(); }
  }, [load]);

  useEffect(() => { if (getToken()) void start(); else setStatus("signed-out"); }, [start]);
  useEffect(() => {
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const switchWorkspace = useCallback(async (id: string) => {
    current.current = null;
    setSelected(null); setDetail(null); setOntology(null); setEntity(null); setCreating(null);
    setNavOpen(false); setOpenError(""); setFilter(""); setArea("use-cases"); setView("overview");
    await load(id);
  }, [load]);

  const open = useCallback(async (id: string) => {
    if (!me) return;
    current.current = id;
    setArea("use-cases");
    setNavOpen(false);
    setSelected(id); setOntology(null); setOntologyError(""); setEntity(null); setOpenError(""); setOpening(true);
    let uc: UseCase;
    try { uc = await api.useCase(me.workspace.id, id); }
    catch (e) {
      // a link to a use case this person may not open, or one that no longer exists: say so, show nothing of it
      if (current.current !== id) return;
      current.current = null;
      setSelected(null); setDetail(null); setOpening(false);
      setOpenError(`The use case “${id}” could not be opened: ${(e as Error).message}`);
      return;
    }
    if (current.current !== id) return;
    setDetail(uc); setOpening(false);
    try {
      const model = await api.ontology(uc.path);
      if (current.current === id) setOntology(model);
    } catch (e) { if (current.current === id) setOntologyError((e as Error).message); }
  }, [me]);

  const refresh = useCallback(async () => {
    if (!me) return;
    const id = current.current;
    setUseCases((await api.useCases(me.workspace.id)).items);
    if (!id) return;
    const uc = await api.useCase(me.workspace.id, id);
    if (current.current === id) setDetail(uc);
  }, [me]);

  // Apply an address: the one the person arrived with, or the one Back and Forward return to.
  const applyPlace = useCallback((place: Place) => {
    setArea(place.area); setView(place.view); setReviewing(place.review ?? ""); setNavOpen(false);
    if (place.area === "use-cases" && place.useCase) { if (place.useCase !== current.current) void open(place.useCase); }
    else if (place.area === "use-cases") { current.current = null; setSelected(null); setDetail(null); setOntology(null); }
  }, [open]);

  // Write the address of what is on screen, and name the browser tab after it. Declared before the effect that
  // applies the address a person arrived with, so that it never runs on the state from before that address.
  useEffect(() => {
    if (status !== "ready" || !me || !placed.current) return;
    const place: Place = { workspace: me.workspace.id, area, view, useCase: selected ?? undefined, review: reviewing || undefined };
    const target = formatPlace(place);
    // an address that names only the workspace is the start screen: it is equivalent to no address at all
    const same = target === window.location.search
      || (!window.location.search && target === formatPlace({ workspace: me.workspace.id, area: "use-cases", view: "overview" }));
    if (!same) {
      if (fromHistory.current) window.history.replaceState(null, "", target || window.location.pathname);
      else window.history.pushState(null, "", target || window.location.pathname);
    }
    fromHistory.current = false;
    document.title = titleOf(place, { useCase: detail?.name, workspace: me.workspace.name });
  }, [status, me, area, view, selected, reviewing, detail]);

  useEffect(() => {
    if (status !== "ready" || !me || placed.current) return;
    placed.current = true;
    const place = parsePlace(window.location.search);
    if (place.area !== "use-cases" || place.useCase) { fromHistory.current = true; applyPlace(place); }
  }, [status, me, applyPlace]);

  useEffect(() => {
    const back = () => {
      if (!placed.current) return;
      const place = parsePlace(window.location.search);
      fromHistory.current = true;
      if (place.workspace && me && place.workspace !== me.workspace.id) { window.location.reload(); return; }
      applyPlace(place);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [applyPlace, me]);

  // The row of tabs scrolls sideways on narrow screens: keep the current tab in sight.
  useEffect(() => {
    document.getElementById(`tab-${view}`)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [view, detail]);

  // The bar's height, for what sticks below it (the bar wraps on narrower screens).
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const set = () => document.documentElement.style.setProperty("--bar-h", `${el.offsetHeight}px`);
    const watch = new ResizeObserver(set);
    watch.observe(el); set();
    return () => watch.disconnect();
  }, [status]);

  async function signIn(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const input = ev.currentTarget.elements.namedItem("token") as HTMLInputElement;
    setToken(input.value.trim()); input.value = ""; setSignInError(""); setShowToken(false); setStatus("loading");
    await start();
  }

  function onTabKey(ev: React.KeyboardEvent<HTMLDivElement>) {
    const next = tabAfterKey(view, ev.key);
    if (!next) return;
    ev.preventDefault();
    setView(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  async function startCreate() {
    setCreateError("");
    try { setCreating((await api.templates()).items); } catch (e) { setCreateError((e as Error).message); setCreating([]); }
  }

  async function create(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (!me) return;
    const f = new FormData(ev.currentTarget);
    try {
      const uc = await api.createUseCase(me.workspace.id, String(f.get("id")), String(f.get("name")), String(f.get("template")));
      setCreating(null);
      await refresh();
      await open(uc.id);
    } catch (e) { setCreateError((e as Error).message); }
  }

  if (status === "signed-out" || status === "unavailable") {
    return (
      <div className="signin-page">
        <main className="signin">
          <div className="signin-mark" aria-hidden="true">◆</div>
          <h1>Autology Studio</h1>
          <p className="muted">Sign in with the API token your administrator gave you. It stays in this browser tab
            and is forgotten when you close it.</p>
          {status === "unavailable" && <p className="warn" role="alert">The platform is unavailable: {signInError}</p>}
          <form onSubmit={signIn}>
            <label htmlFor="token">API token</label>
            <div className="field-action">
              <input id="token" name="token" type={showToken ? "text" : "password"} autoComplete="off" spellCheck={false}
                     autoCapitalize="off" required autoFocus aria-describedby={signInError ? "signin-error" : undefined} />
              <button type="button" className="small" aria-pressed={showToken} onClick={() => setShowToken((v) => !v)}>
                {showToken ? "Hide" : "Show"}<span className="sr-only"> the token</span>
              </button>
            </div>
            <button type="submit" className="primary wide">Open my workspace</button>
          </form>
          {status === "signed-out" && signInError && <p className="error" role="alert" id="signin-error">{signInError}</p>}
          <p className="muted small signin-foot">You see only what the platform lets this token see. No token? Ask a
            workspace administrator to issue one in Access.</p>
        </main>
      </div>
    );
  }
  if (status === "loading" || !me) {
    return (
      <div className="signin-page" aria-busy="true">
        <div className="loading" role="status"><span className="spinner" aria-hidden="true" />Opening your workspace…</div>
      </div>
    );
  }

  const shown = filter.trim().toLowerCase();
  const listed = shown ? useCases.filter((uc) => `${uc.name} ${uc.id}`.toLowerCase().includes(shown)) : useCases;

  return (
    <div className="workbench">
      <a className="skip" href="#workbench-main">Skip to the content</a>
      <header className="bar" ref={bar}>
        <button type="button" className="nav-toggle" aria-expanded={navOpen} aria-controls="workbench-nav"
                onClick={() => setNavOpen((v) => !v)}>
          <span aria-hidden="true">☰</span><span className="sr-only">Navigation</span>
        </button>
        <div className="brand"><span aria-hidden="true">◆</span> Autology Studio</div>
        <div className="context" aria-label="Context">
          {me.tenant && me.tenant.name !== me.workspace.name
            && <><span className="muted" data-testid="tenant-name">{me.tenant.name}</span><span aria-hidden="true">›</span></>}
          {(me.workspaces?.length ?? 0) > 1 ? (
            <>
              <label className="sr-only" htmlFor="workspace">Workspace</label>
              <select id="workspace" value={me.workspace.id} onChange={(e) => void switchWorkspace(e.target.value)}>
                {me.workspaces!.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </>
          ) : <span data-testid="workspace-name">{me.workspace.name}</span>}
          {area === "access" ? <><span aria-hidden="true">›</span><span>Access</span></>
            : area === "review" ? <><span aria-hidden="true">›</span><span>Release review</span></>
            : detail && <><span aria-hidden="true">›</span><span>{detail.name}</span>
            <span className={`stage stage-${detail.effective_stage}`}>{LABELS[detail.stage]}</span></>}
        </div>
        <div className="who">
          <span>{me.member}</span>{me.workspace_admin && <span className="badge">admin</span>}
          <label className="sr-only" htmlFor="theme">Theme</label>
          <select id="theme" value={theme} onChange={(e) => setTheme(e.target.value as typeof theme)}>
            <option value="auto">Auto theme</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
          <button type="button" className="link" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <nav id="workbench-nav" className={`nav${navOpen ? " open" : ""}`} aria-label="Use cases">
        <div className="row spread">
          <h2>Use cases</h2>
          {me.workspace_admin && <button type="button" className="small" onClick={startCreate}>New</button>}
        </div>
        {useCases.length === 0 && <p className="muted small">No use case is open to you in this workspace.</p>}
        {useCases.length > 5 && (
          <>
            <label className="sr-only" htmlFor="uc-filter">Filter use cases</label>
            <input id="uc-filter" type="search" value={filter} onChange={(e) => setFilter(e.target.value)}
                   placeholder="Filter by name or identifier" />
          </>
        )}
        {shown && listed.length === 0 && <p className="muted small" role="status">No use case matches “{filter.trim()}”.</p>}
        <ul className="uc-list">
          {listed.map((uc) => (
            <li key={uc.id}>
              <button type="button" aria-current={area === "use-cases" && uc.id === selected ? "true" : undefined}
                      onClick={() => open(uc.id)}>
                <span className="uc-name">{uc.name}</span>
                <span className="uc-meta">
                  <span className="muted small uc-id">{uc.id}</span>
                  <span className={`stage stage-${uc.effective_stage}`}>{LABELS[uc.stage]}{uc.stale ? " · stale" : ""}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {creating && (
          <form className="card" onSubmit={create} aria-labelledby="new-title">
            <h3 id="new-title">New use case</h3>
            <label htmlFor="c-template">Approved template</label>
            <select id="c-template" name="template" required>
              {creating.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <label htmlFor="c-id">Identifier</label>
            <input id="c-id" name="id" required pattern="[a-z0-9][a-z0-9\-]{0,62}" />
            <label htmlFor="c-name">Name</label>
            <input id="c-name" name="name" required maxLength={120} />
            <div className="row">
              <button type="submit" className="primary">Create in Draft</button>
              <button type="button" onClick={() => setCreating(null)}>Cancel</button>
            </div>
            {createError && <p className="error" role="alert">{createError}</p>}
          </form>
        )}
        <h2 className="section">Workspace</h2>
        <ul className="uc-list">
          <li>
            <button type="button" aria-current={area === "access" ? "true" : undefined} data-testid="open-access"
                    onClick={() => { setNavOpen(false); setArea("access"); }}>
              <span className="uc-name">Access</span>
              <span className="uc-meta"><span className="muted small">members, grants, approvals</span></span>
            </button>
          </li>
          {me.release_approver && (
            <li>
              <button type="button" aria-current={area === "review" ? "true" : undefined} data-testid="open-review-area"
                      onClick={() => { setNavOpen(false); setArea("review"); }}>
                <span className="uc-name">Release review</span>
                <span className="uc-meta"><span className="muted small">open a use case&rsquo;s releases by identifier</span></span>
              </button>
            </li>
          )}
        </ul>
      </nav>

      <main className="main" id="workbench-main" tabIndex={-1} aria-busy={opening || undefined}>
        {opening && <div className="progress" role="status"><span className="sr-only">Opening the use case…</span></div>}
        {area === "access" ? (
          <AccessView key={me.workspace.id} me={me}
                      onOwnToken={(token) => { setToken(token); void load(me.workspace.id); }} />
        ) : area === "review" ? (
          // only what the platform lets a release approver see: the releases of the use case she named
          <section className="review-area" aria-labelledby="review-title">
            <h2 id="review-title">Release review</h2>
            <p className="muted">You have release authority. Open the releases of a use case by its identifier, including
              one you have no other access to: you see its releases and nothing else.</p>
            <form className="card inline-form" key={reviewing} onSubmit={(ev) => {
              ev.preventDefault();
              const id = String(new FormData(ev.currentTarget).get("uc") ?? "").trim();
              if (id) setReviewing(id);
            }}>
              <div>
                <label htmlFor="review-uc">Use case identifier</label>
                <input id="review-uc" name="uc" required pattern="[a-z0-9][a-z0-9\-]{0,62}" defaultValue={reviewing}
                       placeholder="for example: bookings" />
              </div>
              <button type="submit" className="primary" data-testid="open-review">Open its releases</button>
            </form>
            {reviewing && (
              <div data-testid="release-review">
                <p className="notice small" role="note">Releases of <code>{reviewing}</code>. The platform decides what you may see and do here.</p>
                <ReleasesView key={`review-${reviewing}`} workspace={me.workspace.id} member={me.member} admin={me.workspace_admin}
                              useCase={{ id: reviewing, name: reviewing, path: `/w/${me.workspace.id}/u/${reviewing}` } as UseCase}
                              onChanged={refresh} />
              </div>
            )}
          </section>
        ) : !detail ? (
          <div className="empty-state">
            {openError && <p className="error" role="alert" data-testid="open-error">{openError}</p>}
            <div className="empty-mark" aria-hidden="true">◆</div>
            <h2>No use case selected</h2>
            <p className="muted">Choose a use case to see its readiness, model, runs and releases
              {me.workspace_admin ? ", or create one from an approved template." : "."}</p>
            {me.workspace_admin && (
              <button type="button" className="primary" onClick={() => { setNavOpen(true); void startCreate(); }}>
                New use case
              </button>
            )}
            <details className="planned-note">
              <summary>Coming next</summary>
              <ul className="planned small muted" aria-label="Planned areas">
                <li>AI Architect with a language model — only where the owner authorised a provider for the workspace (D7/D10); elsewhere a sandbox architect and blueprints</li>
                <li>Processes, organisation — planned</li>
              </ul>
            </details>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="Views" className="tabs" onKeyDown={onTabKey}>
              {TAB_GROUPS.map((group) => (
                <div key={group.label} role="presentation" className="tab-group" data-label={group.label}>
                  {group.tabs.map((tab) => (
                    <button key={tab.view} role="tab" id={`tab-${tab.view}`} aria-selected={view === tab.view}
                            aria-controls="view-panel" tabIndex={view === tab.view ? 0 : -1}
                            onClick={() => setView(tab.view)}>{tab.name}</button>
                  ))}
                </div>
              ))}
            </div>
            <div role="tabpanel" id="view-panel" aria-labelledby={`tab-${view}`} className="view-panel">
            {view === "overview" && <StageOverview workspace={me.workspace.id} useCase={detail} admin={me.workspace_admin}
                                                   onChanged={refresh} />}
            {view === "model" && (ontologyError ? <p className="error" role="alert">{ontologyError}</p>
              : ontology ? <OntologyView ontology={ontology} selected={entity} onSelect={setEntity} />
              : <p className="muted" aria-busy="true">Loading the model…</p>)}
            {view === "onboarding" && <OnboardingView key={detail.id} workspace={me.workspace.id} useCase={detail}
                                                      admin={me.workspace_admin} member={me.member} onChanged={refresh} />}
            {view === "design" && <DesignView key={detail.id} path={detail.path} admin={me.workspace_admin} />}
            {view === "agents" && <AgentsView key={detail.id} path={detail.path} admin={me.workspace_admin} />}
            {view === "runs" && <RunsView key={`${detail.id}-${detail.effective_stage}`} workspace={me.workspace.id} useCase={detail} onChanged={refresh} />}
            {view === "application" && <ApplicationDesigner key={detail.id} workspace={me.workspace.id} useCase={detail}
                                                            admin={me.workspace_admin} ontology={ontology} />}
            {view === "releases" && <ReleasesView key={detail.id} workspace={me.workspace.id} useCase={detail}
                                                  member={me.member} admin={me.workspace_admin} onChanged={refresh} />}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
