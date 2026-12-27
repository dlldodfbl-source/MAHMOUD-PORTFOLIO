import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownUp, ArrowRight, Bell, Check, CheckCircle2,
  ChevronLeft, ChevronRight, CircleDollarSign, Clock3, Globe2,
  Inbox, LayoutDashboard, LogOut, Mail, LockKeyhole, Eye, EyeOff, MessageCircle,
  Phone, RefreshCw, Search, SlidersHorizontal, Trash2, UsersRound, X,
} from "lucide-react";
import "../styles/AdminDashboard.css";
import { api, readSession, storeSession, tokenExpiry } from "../lib/api";
import { getCountries } from "libphonenumber-js";

const STATUSES = ["New", "Contacted", "InProgress", "Completed", "Rejected"];
const STATUS_LABELS = { New: "New", Contacted: "Contacted", InProgress: "In progress", Completed: "Completed", Rejected: "Rejected" };
const STATUS_CLASSES = { New: "new", Contacted: "contacted", InProgress: "progress", Completed: "completed", Rejected: "rejected" };
const PROJECTS = ["Websites", "Dashboard", "System", "Application", "Landing Page", "Desktop Application", "Website Update / Redesign", "Portfolio"];
const PAGE_SIZE = 8;

function statusOf(value) {
  if (typeof value === "number" || /^\d$/.test(String(value))) return STATUSES[Number(value)] || "New";
  return STATUSES.find(s => s.toLowerCase() === String(value).replace(/\s/g, "").toLowerCase()) || "New";
}
function initials(name = "") { return name.trim().split(/\s+/).slice(0, 2).map(s => s[0]).join("").toUpperCase() || "?"; }
function dateLabel(date) {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function Status({ value }) {
  const s = statusOf(value);
  return <span className={`ad-status ad-status--${STATUS_CLASSES[s]}`}><i />{STATUS_LABELS[s]}</span>;
}
function Avatar({ name, id, large = false }) {
  return <span className={`ad-avatar ad-avatar--${Math.abs(Number(id) || 0) % 4}${large ? " ad-avatar--large" : ""}`}>{initials(name)}</span>;
}

export default function AdminDashboard() {
  const [session, setSession] = useState(readSession);
  const [authError, setAuthError] = useState("");
  const logout = useCallback((message = "") => { storeSession(null); setSession(null); setAuthError(message); }, []);
  const expireSession = useCallback(() => logout("Your session has expired. Please sign in again."), [logout]);
  useEffect(() => {
    if (!session) return;
    const expire = () => { if (tokenExpiry(session.token) <= Date.now()) logout("Your session has expired. Please sign in again."); };
    const timer = setTimeout(expire, Math.max(0, tokenExpiry(session.token) - Date.now()));
    window.addEventListener("focus", expire);
    return () => { clearTimeout(timer); window.removeEventListener("focus", expire); };
  }, [session, logout]);
  async function login(credentials) {
    const result = await api("/api/auth/login", { method: "POST", body: JSON.stringify(credentials) });
    if (tokenExpiry(result.token) <= Date.now()) throw new Error("Invalid session received.");
    storeSession(result); setSession(result); setAuthError("");
  }
  return session ? <DashboardWorkspace token={session.token} onLogout={logout} onExpired={expireSession}/>
    : <AdminLogin onLogin={login} authError={authError}/>;
}

export function AdminLogin({ onLogin, authError }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (!onLogin || busy) return;
    setBusy(true); setError("");
    try { await onLogin({ email: email.trim(), password }); }
    catch (err) { setError(err.message); }
    finally { setPassword(""); setBusy(false); }
  }
  return <div className="ad-root ad-login-root">
    <div className="ad-ambient" aria-hidden="true"/>
    <main className="ad-login-window ad-glass">
      <div className="ad-login-mark"><LockKeyhole size={30} strokeWidth={1.6}/></div>
      <h1>Welcome back.</h1>
      <p className="ad-login-intro">Sign in to your private workspace.</p>
      <form className="ad-login-form" onSubmit={submit}>
        <label>Email address<div className="ad-login-input"><Mail size={19}/><input required type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} disabled={!onLogin || busy}/></div></label>
        <label>Password<div className="ad-login-input"><LockKeyhole size={18}/><input required type={show ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} disabled={!onLogin || busy}/><button type="button" onClick={() => setShow(v => !v)} disabled={!onLogin || busy} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></label>
        {(error || authError) && <p className="ad-login-error" role="alert">{error || authError}</p>}
        <button type="submit" className="ad-login-submit" disabled={!onLogin || busy}>{busy ? "Signing in…" : "Sign in"}<ArrowRight size={19}/></button>
      </form>
    </main>
  </div>;
}

function DashboardWorkspace({ token, onLogout, onExpired, adminName = "Mahmoud" }) {
  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [listTotal, setListTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recentNew, setRecentNew] = useState([]);
  const [activity, setActivity] = useState([]);
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("overview");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("");
  const [country, setCountry] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [toast, setToast] = useState("");
  const refreshing = loading;
  const onRefresh = refresh;
  const toastTimer = useRef(null);

  const countries = useMemo(() => { const names = new Intl.DisplayNames(["en"], { type: "region" }); return getCountries().map(code => names.of(code)).sort(); }, []);
  const projects = useMemo(() => [...new Set([...PROJECTS, ...entries.map(r => r.projectType).filter(Boolean)])], [entries]);
  const counts = useMemo(() => {
    const result = Object.fromEntries(STATUSES.map(s => [s, 0]));
    entries.forEach(r => result[statusOf(r.status)]++);
    return result;
  }, [entries]);
  const totals = stats ? {
    total: stats.total ?? entries.length, New: stats.newRequests ?? counts.New,
    Contacted: stats.contacted ?? counts.Contacted, InProgress: stats.inProgress ?? counts.InProgress,
    Completed: stats.completed ?? counts.Completed, Rejected: stats.rejected ?? counts.Rejected,
  } : { total: entries.length, ...counts };
  const totalPages = Math.max(1, Math.ceil(listTotal / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = entries;
  const query = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (view === "requests") {
    if (search.trim()) query.set("search", search.trim());
    if (statusFilter !== "All") query.set("status", String(STATUSES.indexOf(statusFilter)));
    if (project) query.set("projectType", project);
    if (country) query.set("country", country);
    if (from) query.set("from", from + "T00:00:00.000Z");
    if (to) query.set("to", to + "T23:59:59.999Z");
  }
  const queryString = query.toString();
  const authorized = useCallback(async (path, options = {}) => {
    if (tokenExpiry(token) <= Date.now()) { onExpired(); throw new Error("Your session has expired."); }
    try { return await api(path, { ...options, token }); }
    catch (err) { if (err.status === 401) onExpired(); throw err; }
  }, [token, onExpired]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true); setError("");
      try {
        const result = await authorized("/api/requests?" + queryString);
        if (!active) return;
        if (page > Math.max(1, Math.ceil(result.total / PAGE_SIZE))) { setPage(Math.max(1, Math.ceil(result.total / PAGE_SIZE))); return; }
        setEntries(result.items); setListTotal(result.total);
      } catch (err) { if (active) { setError(err.message); setEntries([]); } }
      finally { if (active) setLoading(false); }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [queryString, revision, page, authorized]);
  useEffect(() => {
    let active = true;
    async function loadOverview() {
      try {
        const [summary, incoming, ...days] = await Promise.all([
          authorized("/api/requests/stats"), authorized("/api/requests?status=0&pageSize=5"),
          ...Array.from({ length: 7 }, (_, i) => {
            const date = new Date(); date.setUTCHours(0,0,0,0); date.setUTCDate(date.getUTCDate() - 6 + i);
            const end = new Date(date); end.setUTCHours(23,59,59,999);
            return authorized("/api/requests?" + new URLSearchParams({ from: date.toISOString(), to: end.toISOString(), pageSize: "1" })).then(result => ({ date: date.toISOString(), count: result.total }));
          }),
        ]);
        if (active) { setStats(summary); setRecentNew(incoming.items); setActivity(days); }
      } catch (err) { if (active) setError(err.message); }
    }
    loadOverview();
    return () => { active = false; };
  }, [revision, authorized]);
  const filterCount = [project, country, from, to].filter(Boolean).length;

  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => {
    if (!notifications) return;
    const close = e => { if (e.key === "Escape") { setNotifications(false); } };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [notifications]);

  function notify(message) {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }
  function setFilter(setter, value) { setter(value); setPage(1); }
  function go(nextView, status = "All") {
    setView(nextView); setStatusFilter(status); setPage(1);
    setSearch(""); setProject(""); setCountry(""); setFrom(""); setTo("");
  }
  function resetFilters() {
    setSearch(""); setProject(""); setCountry(""); setFrom(""); setTo(""); setStatusFilter("All"); setPage(1);
  }
  async function openRequest(id) {
    setNotifications(false);
    try { setSelected(await authorized("/api/requests/" + id)); }
    catch (err) { setError(err.message); notify(err.message); }
  }
  async function saveRequest(id, changes) {
    await authorized("/api/requests/" + id + "/status", { method: "PATCH", body: JSON.stringify({ ...changes, status: STATUSES.indexOf(changes.status) }) });
    setSelected(await authorized("/api/requests/" + id));
    setRevision(value => value + 1); notify("Request updated.");
  }
  async function deleteRequest(id) {
    await authorized("/api/requests/" + id, { method: "DELETE" });
    setSelected(null); setRevision(value => value + 1); notify("Request deleted.");
  }
  function refresh() { setRevision(value => value + 1); }

  const statCards = [
    { label: "Total requests", count: totals.total, icon: UsersRound, color: "silver", status: "All" },
    { label: "New requests", count: totals.New, icon: Inbox, color: "blue", status: "New" },
    { label: "In progress", count: totals.InProgress, icon: Activity, color: "amber", status: "InProgress" },
    { label: "Completed", count: totals.Completed, icon: CheckCircle2, color: "green", status: "Completed" },
  ];

  return (
    <div className="ad-root">
      <div className="ad-ambient" aria-hidden="true" />
      <div className="ad-spatial-stage">
        <nav className="ad-dock ad-glass" aria-label="Dashboard navigation">
          <button className={view === "overview" ? "ad-dock-active" : ""} aria-label="Overview" title="Overview" onClick={() => go("overview")}><LayoutDashboard size={21}/></button>
          <button className={view === "requests" && statusFilter === "All" ? "ad-dock-active" : ""} aria-label="All requests" title="All requests" onClick={() => go("requests")}><Inbox size={21}/></button>
          <button className={view === "requests" && statusFilter === "New" ? "ad-dock-active" : ""} aria-label="New requests" title="New requests" onClick={() => go("requests","New")}><Bell size={20}/>{totals.New > 0 && <i/>}</button>
          <button className={view === "requests" && statusFilter === "InProgress" ? "ad-dock-active" : ""} aria-label="In progress" title="In progress" onClick={() => go("requests","InProgress")}><Activity size={21}/></button>
          <button className={view === "requests" && statusFilter === "Completed" ? "ad-dock-active" : ""} aria-label="Completed" title="Completed" onClick={() => go("requests","Completed")}><CheckCircle2 size={21}/></button>
          {onLogout && <button className="ad-dock-logout" aria-label="Sign out" title="Sign out" onClick={() => onLogout()}><LogOut size={20}/></button>}
        </nav>
        <main className="ad-main ad-window ad-glass">
          <header className="ad-spatial-header">
            <div className="ad-window-title"><h1>{view === "overview" ? `Hi, ${adminName.split(" ")[0]}` : "Client requests"}</h1><span>{"Portfolio workspace"}</span></div>
            <div className="ad-top-actions">
              <label className="ad-global-search"><Search size={17}/><input aria-label="Search all requests" placeholder="Search" value={search} onChange={e => { if (view !== "requests") { go("requests"); } setFilter(setSearch,e.target.value); }}/></label>
              {onRefresh && <button className="ad-icon-button" onClick={refresh} disabled={refreshing} aria-label="Refresh requests" title="Refresh"><RefreshCw size={18} className={refreshing ? "ad-spin" : ""}/></button>}
              <div className="ad-notifications-wrap"><button className="ad-icon-button ad-bell" aria-label="Notifications" aria-expanded={notifications} onClick={() => setNotifications(v => !v)}><Bell size={19}/>{totals.New > 0 && <span/>}</button>
              {notifications && <div className="ad-notifications ad-glass"><div className="ad-popover-heading"><strong>New requests</strong><button className="ad-icon-button" aria-label="Close notifications" onClick={() => setNotifications(false)}><X size={16}/></button></div>{recentNew.length ? recentNew.map(r => <button className="ad-notification-item" key={r.id} onClick={() => openRequest(r.id)}><Avatar name={r.name} id={r.id}/><span><strong>{r.name}</strong><small>{r.projectType}</small></span><ChevronRight size={15}/></button>) : <p>No new requests.</p>}</div>}</div>
              <span className="ad-top-avatar" title={adminName}>{initials(adminName)}</span>
            </div>
          </header>
          {view === "overview" && error && <p className="ad-error" role="alert">{error}</p>}
          {view === "overview" && <div className="ad-spatial-grid">
            <section className="ad-glass ad-incoming">
              <div className="ad-panel-head"><div><h2>Recent requests <small>({totals.total})</small></h2></div><button className="ad-pill" onClick={() => go("requests")}>View all <ArrowRight size={14}/></button></div>
              <div className="ad-incoming-list">
                {loading ? <p className="ad-inline-empty">Loading requests…</p> : entries.length ? [...entries].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5).map(r => <button key={r.id} className="ad-incoming-row" onClick={() => openRequest(r.id)}><Avatar name={r.name} id={r.id}/><span className="ad-incoming-name"><strong>{r.name}</strong><small>{r.projectType}</small></span><Status value={r.status}/><ChevronRight size={16}/></button>) : <p className="ad-inline-empty">No requests yet.</p>}
              </div>
            </section>
            <section className="ad-glass ad-ring-panel">
              <div className="ad-panel-head"><div><h2>Request status</h2><p>All incoming requests</p></div></div>
              <StatusRings totals={totals}/>
              <div className="ad-ring-legend">{STATUSES.map(s => <button key={s} onClick={() => go("requests",s)}><i className={`ad-dot--${STATUS_CLASSES[s]}`}/><span>{STATUS_LABELS[s]}</span><strong>{totals[s]}</strong></button>)}</div>
            </section>
            <section className="ad-spatial-stats" aria-label="Request statistics">{statCards.map(({label,count,icon:Icon,color,status}) => <button className="ad-glass ad-spatial-stat" key={label} onClick={() => go("requests",status)}><span className={`ad-spatial-stat-icon ad-tone--${color}`}><Icon size={24} strokeWidth={1.8}/></span><span><strong>{count}</strong><small>{label}</small></span><ChevronRight size={17}/></button>)}</section>
            <section className="ad-glass ad-activity-panel"><div className="ad-panel-head"><div><h2>Request activity</h2><p>Incoming requests over the last 7 days</p></div><span className="ad-pill ad-date-pill">Last 7 days</span></div><ActivityChart activity={activity}/></section>
            <section className="ad-glass ad-followup-panel"><div className="ad-panel-head"><div><h2>Follow up</h2><p>Awaiting your first response</p></div><span className="ad-followup-count">{totals.New}</span></div>{recentNew.length ? recentNew.slice(0,2).map(r => <button className="ad-latest-row" key={r.id} onClick={() => openRequest(r.id)}><Avatar name={r.name} id={r.id}/><span><strong>{r.name}</strong><small>{r.projectType}</small></span><ChevronRight size={15}/></button>) : <p className="ad-inline-empty">You're all caught up.</p>}<button className="ad-pill ad-followup-button" onClick={() => go("requests","New")}>Open new requests <ArrowRight size={15}/></button></section>
            {error && <p className="ad-error ad-overview-error" role="alert">{error}</p>}
          </div>}
          {view === "requests" && 
        <section className="ad-requests ad-glass" aria-label="Client requests">
          <div className="ad-panel-head ad-table-heading"><div><h2>{view === "overview" ? "Recent requests" : "All client requests"}</h2><p>{listTotal} {listTotal === 1 ? "request" : "requests"}{filterCount ? " matching your filters" : ""}</p></div><button className={`ad-filter-button ${filtersOpen ? "ad-filter-button--active" : ""}`} onClick={() => setFiltersOpen(v => !v)} aria-expanded={filtersOpen}><SlidersHorizontal size={16} /> Filters {filterCount > 0 && <b>{filterCount}</b>}</button></div>
          <div className="ad-toolbar">
            <label className="ad-search"><Search size={18}/><input aria-label="Search requests" placeholder="Search name, email or phone..." value={search} onChange={e => setFilter(setSearch, e.target.value)} />{search && <button aria-label="Clear search" onClick={() => setFilter(setSearch, "")}><X size={15}/></button>}</label>
            <div className="ad-sort"><ArrowDownUp size={16}/><select aria-label="Sort requests" value="newest" disabled title="Newest first"><option value="newest">Newest first</option></select></div>
          </div>
          {filtersOpen && <div className="ad-extra-filters"><label>Project<select value={project} onChange={e => setFilter(setProject, e.target.value)}><option value="">All projects</option>{projects.map(p => <option key={p}>{p}</option>)}</select></label><label>Country<select value={country} onChange={e => setFilter(setCountry, e.target.value)}><option value="">All countries</option>{countries.map(c => <option key={c}>{c}</option>)}</select></label><label>From<input type="date" value={from} max={to || undefined} onChange={e => setFilter(setFrom, e.target.value)} /></label><label>To<input type="date" value={to} min={from || undefined} onChange={e => setFilter(setTo, e.target.value)} /></label><button className="ad-text-button ad-reset" onClick={resetFilters}>Reset filters</button></div>}
          <div className="ad-tabs" aria-label="Filter by status">
            {["All", ...STATUSES].map(s => <button key={s} className={s === statusFilter ? "ad-tab--active" : ""} aria-pressed={s === statusFilter} onClick={() => setFilter(setStatusFilter, s)}>{s === "All" ? "All requests" : STATUS_LABELS[s]}{s === "All" && <span>{totals.total}</span>}</button>)}
          </div>
          {error && <p className="ad-error" role="alert">{error}</p>}
          {loading ? <div className="ad-empty"><Activity size={28}/><strong>Loading requests…</strong></div> : visible.length ? <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Client</th><th>Project</th><th>Budget</th><th>Status</th><th>Received</th><th><span className="ad-sr-only">Details</span></th></tr></thead><tbody>
            {visible.map(r => <tr key={r.id}><td><div className="ad-client-cell"><Avatar name={r.name} id={r.id}/><div><button className="ad-client-name" onClick={() => openRequest(r.id)}>{r.name}</button><small>{r.email || "—"}</small></div></div></td><td><strong>{r.projectType || "—"}</strong><small><Globe2 size={12}/> {r.country || "—"}</small></td><td className="ad-budget">{r.budget || "Not specified"}</td><td><Status value={r.status}/></td><td className="ad-received">{dateLabel(r.createdAt)}</td><td><button className="ad-row-open" onClick={() => openRequest(r.id)} aria-label={`Open request from ${r.name}`}><ChevronRight size={18}/></button></td></tr>)}
          </tbody></table></div> : <div className="ad-empty"><Inbox size={31}/><strong>No requests found</strong><p>Try another search or clear your filters.</p><button className="ad-secondary" onClick={resetFilters}>Clear filters</button></div>}
          <footer className="ad-table-footer"><span>{listTotal ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, listTotal)} of ${listTotal}` : "0 requests"}</span><div className="ad-page-controls"><button aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17}/></button><span>{currentPage} / {totalPages}</span><button aria-label="Next page" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17}/></button></div></footer>
        </section>}
        </main>
      </div>
      {selected && <RequestDetails key={selected.id} request={selected} onClose={() => setSelected(null)} onSave={saveRequest} onDelete={deleteRequest} canSave={true} canDelete={true}/>}
      {toast && <div className="ad-toast" role="status"><Check size={18}/>{toast}<button aria-label="Dismiss" onClick={() => setToast("")}><X size={16}/></button></div>}
    </div>
  );
}

function StatusRings({ totals }) {
  const colors = {New:"#b8d5ec",Contacted:"#b7b8d0",InProgress:"#e9ce9a",Completed:"#a7d6b1",Rejected:"#c9a9af"};
  const total = Math.max(1, STATUSES.reduce((sum,s) => sum + (Number(totals[s]) || 0),0));
  return <div className="ad-rings" aria-label={STATUSES.map(s=>`${STATUS_LABELS[s]}: ${totals[s]}`).join(", ")} role="img">
    {STATUSES.map((s,i) => <div key={s} className="ad-ring" style={{"--ring-size": `${100-i*15}%`, "--ring-angle": `${Math.min(100,(Number(totals[s])||0)/total*100)}%`, "--ring-color":colors[s]}}/>)}
    <div className="ad-ring-core"><strong>{totals.total}</strong><small>Requests</small></div>
  </div>;
}

function ActivityChart({activity}) {
  const peak = Math.max(1, ...activity.map(day => day.count));
  return <div className="ad-activity-chart" aria-label="Requests per UTC day">
    {activity.map(day => <div className="ad-chart-column" key={day.date} title={dateLabel(day.date) + ": " + day.count + " requests"}><div className="ad-chart-bar-track"><div className="ad-chart-bar" style={{height: day.count / peak * 100 + "%"}}/><span>{day.count}</span></div><small>{new Date(day.date).toLocaleDateString("en-GB",{weekday:"short",timeZone:"UTC"})}</small></div>)}
  </div>;
}

function RequestDetails({ request, onClose, onSave, onDelete, canSave, canDelete }) {
  const [status, setStatus] = useState(statusOf(request.status));
  const [notes, setNotes] = useState(request.adminNotes || "");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    const previous = document.activeElement;
    el.showModal();
    return () => { el.close(); previous?.focus?.(); };
  }, []);
  const phone = String(request.phoneNumber || "").replace(/[^+\d]/g, "");
  const validPhone = /^\+[1-9]\d{6,14}$/.test(phone);
  const email = String(request.email || "");
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const changed = status !== statusOf(request.status) || notes !== (request.adminNotes || "");
  async function save() {
    if (!changed || busy || !canSave) return;
    setBusy(true); setError(""); setFeedback("");
    try { await onSave(request.id, { status, adminNotes: notes }); setFeedback("Changes saved."); }
    catch (err) { setError(err?.message || "Unable to save your changes."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (busy || !canDelete) return;
    setBusy(true); setError("");
    try { await onDelete(request.id); }
    catch (err) { setError(err?.message || "Unable to delete the request."); setBusy(false); }
  }
  return (
    <dialog className="ad-details ad-glass" ref={dialog} onCancel={e => { e.preventDefault(); if (!busy) onClose(); }} onClick={e => { if (e.target === dialog.current && !busy) onClose(); }} aria-labelledby="ad-detail-title">
      <div className="ad-drawer-inner">
        <header className="ad-detail-header"><div><small>REQUEST #{request.id}</small><h2 id="ad-detail-title">Client details</h2></div><button className="ad-icon-button" onClick={onClose} disabled={busy} aria-label="Close details"><X size={22}/></button></header>
        <div className="ad-detail-scroll">
          <div className="ad-detail-profile"><Avatar name={request.name} id={request.id} large/><div><h3>{request.name}</h3><span>{request.projectType}</span></div><Status value={request.status}/></div>
          <section className="ad-detail-section"><h4>Contact information</h4>
            <div className="ad-contact-info"><span><Mail size={17}/></span><div><small>Email address</small><strong>{email || "Not provided"}</strong></div></div>
            <div className="ad-contact-info"><span><Phone size={17}/></span><div><small>Phone number</small><strong>{request.phoneNumber || "Not provided"}</strong></div></div>
            <div className="ad-contact-info"><span><Globe2 size={17}/></span><div><small>Country</small><strong>{request.country || "Not provided"}</strong></div></div>
            <div className="ad-contact-actions">
              {validPhone ? <a href={`https://wa.me/${phone.slice(1)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/> WhatsApp</a> : <button disabled><MessageCircle size={18}/> WhatsApp</button>}
              {validEmail ? <a href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Your project inquiry")}`}><Mail size={18}/> Email</a> : <button disabled><Mail size={18}/> Email</button>}
              {validPhone ? <a href={`tel:${phone}`}><Phone size={17}/> Call</a> : <button disabled><Phone size={17}/> Call</button>}
            </div>
          </section>
          <section className="ad-detail-section"><h4>Project information</h4><div className="ad-detail-pairs"><div><CircleDollarSign size={18}/><small>Budget</small><strong>{request.budget || "Not specified"}</strong></div><div><Clock3 size={18}/><small>Received</small><strong>{dateLabel(request.createdAt)}</strong></div></div><p className="ad-client-message">{request.message || "No project description provided."}</p></section>
          <section className="ad-detail-section ad-edit-section"><h4>Manage request</h4><label>Status<select value={status} onChange={e => setStatus(e.target.value)} disabled={busy || !canSave}>{STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></label><label>Private notes<textarea rows={4} maxLength={4000} value={notes} onChange={e => setNotes(e.target.value)} disabled={busy || !canSave} placeholder="Add a note about this client…" /></label></section>
          {feedback && <p className="ad-detail-feedback" role="status">{feedback}</p>}
          {error && <p className="ad-error" role="alert">{error}</p>}
          {confirmDelete && <div className="ad-delete-confirm" role="alert"><strong>Delete this request?</strong><p>{"This action cannot be undone."}</p><div><button className="ad-secondary" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</button><button className="ad-danger" disabled={busy} onClick={remove}>Delete request</button></div></div>}
        </div>
        <footer className="ad-detail-footer"><button className="ad-delete-trigger" disabled={busy || !canDelete} onClick={() => setConfirmDelete(v => !v)} aria-label="Delete request"><Trash2 size={19}/></button><button className="ad-primary" disabled={!changed || busy || !canSave} onClick={save}>{busy ? "Working…" : "Save changes"} <Check size={18}/></button></footer>
      </div>
    </dialog>
  );
}
