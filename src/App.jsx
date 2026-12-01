import { useState, useEffect, useCallback, useRef } from "react";
import { fmtL } from "./engine/format.js";
import { CatalogueProvider, useCatalogue } from "./context/CatalogueContext.jsx";
import { CatalogueGate } from "./components/CatalogueLoading.jsx";
import { MethodologyDrawer } from "./components/MethodologyDrawer.jsx";
import { Overview } from "./pages/Overview.jsx";
import { Discover } from "./pages/Discover.jsx";
import { Eligibility } from "./pages/Eligibility.jsx";
import { Compare } from "./pages/Compare.jsx";
import { Intelligence } from "./pages/Intelligence.jsx";
import { Combine } from "./pages/Combine.jsx";
import { PublicMoney } from "./pages/PublicMoney.jsx";
import { About } from "./pages/About.jsx";
import { Story } from "./pages/Story.jsx";
import { LiveAudience } from "./pages/LiveAudience.jsx";
import { LiveScreen } from "./pages/LiveScreen.jsx";

const NAV = [
  ["overview", "Overview"], ["story", "Family Story"], ["discover", "Discover Schemes"], ["eligibility", "My Eligibility"],
  ["compare", "Compare"], ["intel", "Scheme Intelligence"], ["combine", "Combination Engine"],
  ["money", "Public Money"], ["about", "About"],
];
const EXTRA_ROUTES = { live: "Live Audience", screen: "Projector Screen" };
const TAB_LABELS = { ...Object.fromEntries(NAV), ...EXTRA_ROUTES };

function readInitialTab() {
  const raw = (window.location.hash || "").split("?")[0].replace(/^#\/?/, "").trim();
  if (!raw || raw === "tour") return "overview";
  return TAB_LABELS[raw] ? raw : "notfound";
}

function Shell() {
  const { schemes: SCHEMES } = useCatalogue();
  const [tab, setTab] = useState(readInitialTab);
  const [schemeId, setSchemeId] = useState("pmegp");
  const [profile, setProfile] = useState(null);
  const [compare, setCompare] = useState([]);
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const [method, setMethod] = useState(false);
  const [tourReset, setTourReset] = useState(0);
  const [navHistory, setNavHistory] = useState([]);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const notify = useCallback((msg, kind = "ok") => {
    clearTimeout(toastTimerRef.current);
    setToast({ msg, kind });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.removeAttribute("data-theme");
    try { localStorage.removeItem("s360_theme"); } catch {}
  }, []);

  // Dynamic page title per active view & selected scheme.
  useEffect(() => {
    if (tab === "notfound") {
      document.title = "404 Page Not Found — Subsidy360";
      return;
    }
    if (tab === "intel") {
      const s = SCHEMES.find(x => x.id === schemeId);
      document.title = s ? `${s.short} — Scheme Intelligence — Subsidy360` : "Scheme Intelligence — Subsidy360";
      return;
    }
    document.title = tab === "overview"
      ? "Subsidy360 — Discover. Qualify. Compare. Understand."
      : `${TAB_LABELS[tab] || "Overview"} — Subsidy360`;
  }, [tab, schemeId, SCHEMES]);

  // Close mobile menu or methodology drawer on Escape.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenu(false);
        setMethod(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Sync browser Back/Forward with view state.
  useEffect(() => {
    const onPop = (e) => {
      if (e.state && e.state.tab) {
        setTab(TAB_LABELS[e.state.tab] ? e.state.tab : "notfound");
        if (e.state.schemeId) setSchemeId(e.state.schemeId);
        setMenu(false);
        setNavHistory(h => h.slice(0, -1));
      } else {
        setTab(readInitialTab());
      }
    };
    window.addEventListener("popstate", onPop);
    const onHash = () => {
      const next = readInitialTab();
      setTab(next);
      setMenu(false);
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    window.__SUBSIDY360_TOUR_BRIDGE__ = {
      snapshot: () => ({ tab, schemeId, profile, compare, query, menu, method }),
      resetForTour: () => {
        setTab("overview"); setSchemeId("pmegp"); setProfile(null);
        setCompare([]); setQuery(""); setMenu(false); setMethod(false);
        setNavHistory([]);
        setTourReset(v => v + 1);
        window.scrollTo({ top: 0 });
      },
      restoreAfterTour: (snap) => {
        if (!snap) return;
        setTab(snap.tab || "overview"); setSchemeId(snap.schemeId || "pmegp");
        setProfile(snap.profile ?? null); setCompare(snap.compare || []);
        setQuery(snap.query || ""); setMenu(false); setMethod(false);
        setTourReset(v => v + 1);
      },
      setMenuOpen: (open) => setMenu(Boolean(open)),
      goTab: (t) => { setTab(t); setMenu(false); },
      openEligibilityWizard: () => {
        setProfile(null); setTab("eligibility"); setMenu(false); setTourReset(v => v + 1);
      },
      loadSampleEligibility: () => {
        setProfile({
          state: "Gujarat", district: "", areaType: "rural",
          applicants: ["farmer", "household"], applicant: "farmer", applicantOther: "",
          sectors: ["solar-renewable-energy", "agriculture-farmers"], sector: "solar-renewable-energy",
          income: "u3", turnover: "none", invest: 1, stage: "new", loan: false,
          specifics: {}, demographics: { socialCategory: "", gender: "", ageGroup: "", isDisability: "" },
        });
        setTab("eligibility");
        setTourReset(v => v + 1);
        window.scrollTo({ top: 0 });
      },
    };
    return () => { delete window.__SUBSIDY360_TOUR_BRIDGE__; };
  }, [tab, schemeId, profile, compare, query, menu, method]);

  const go = useCallback((t, id) => {
    const nextTab = TAB_LABELS[t] ? t : "notfound";
    const nextId = id || schemeId;
    if (nextTab !== tab || (id && id !== schemeId)) {
      setNavHistory(h => [...h.slice(-19), { tab, schemeId }]);
      try {
        window.history.pushState({ tab: nextTab, schemeId: nextId }, "", `#${nextTab}`);
      } catch {}
    }
    if (id) setSchemeId(id);
    setTab(nextTab);
    setMenu(false);
    window.scrollTo({ top: 0 });
  }, [tab, schemeId]);

  const goBack = useCallback(() => {
    if (navHistory.length > 0) {
      const prev = navHistory[navHistory.length - 1];
      setNavHistory(h => h.slice(0, -1));
      if (prev.schemeId) setSchemeId(prev.schemeId);
      setTab(prev.tab || "overview");
      setMenu(false);
      window.scrollTo({ top: 0 });
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      go("overview");
    }
  }, [navHistory, go]);

  const toggleCompare = useCallback((id) => {
    const item = SCHEMES.find(s => s.id === id);
    const label = item?.short || "Scheme";
    setCompare(c => {
      if (c.includes(id)) {
        notify(`Removed ${label} from comparison`, "ok");
        return c.filter(x => x !== id);
      }
      if (c.length >= 4) {
        notify("You can compare up to 4 schemes at a time. Remove one slot first.", "err");
        return c;
      }
      notify(`Added ${label} to comparison`, "ok");
      return [...c, id];
    });
  }, [SCHEMES, notify]);

  const handleSetProfile = useCallback((nextProfile) => {
    setProfile(nextProfile);
    if (nextProfile) notify("Eligibility profile saved — matched schemes ready.", "ok");
    else notify("Eligibility profile cleared.", "ok");
  }, [notify]);

  const notFoundView = (
    <div className="fadein" style={{ padding: "48px 0", maxWidth: 620 }}>
      <div className="eyebrow" style={{ marginBottom: 10 }}>404 · Page not found</div>
      <h2 className="sec" style={{ marginBottom: 10 }}>This view does not exist.</h2>
      <p className="sub" style={{ fontSize: 15, marginBottom: 22 }}>
        The page or section you requested could not be found in Subsidy360.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="btn sec" onClick={goBack}>← Previous page</button>
        <button type="button" className="btn pri" onClick={() => go("overview")}>Go to Overview</button>
      </div>
    </div>
  );

  const view = {
    overview: <Overview go={go} setQuery={setQuery} compare={compare} toggleCompare={toggleCompare} />,
    story: <Story go={go} />,
    discover: <Discover go={go} profile={profile} compare={compare} toggleCompare={toggleCompare} query={query} setQuery={setQuery} />,
    eligibility: <Eligibility go={go} profile={profile} setProfile={handleSetProfile} />,
    compare: <Compare compare={compare} toggleCompare={toggleCompare} setCompare={setCompare} go={go} notify={notify} />,
    intel: <Intelligence schemeId={schemeId} setSchemeId={setSchemeId} go={go} profile={profile} />,
    combine: <Combine compare={compare} />,
    money: <PublicMoney openMethod={() => setMethod(true)} />,
    about: <About openMethod={() => setMethod(true)} />,
    live: <LiveAudience go={go} />,
    screen: <LiveScreen go={go} />,
  }[tab] || notFoundView;

  const prevEntry = navHistory[navHistory.length - 1];
  const tickerTxt = SCHEMES.slice(0, 8).map(s => ` ${(s.short || "SCHEME").toUpperCase()} · ${(s.level || "CENTRAL/STATE").toUpperCase()} · MAX ${s.maxBenefitL != null ? fmtL(s.maxBenefitL).toUpperCase() : "SCALE-BASED"} · VERIFIED ${(s.verified || "ACTIVE").toUpperCase()}  ▪ `).join("");

  return (
    <div className="s360">
      <div className="gridbg" aria-hidden="true" />
      <div className="wmk-layer" aria-hidden="true" />
      <div className="wmk-fixed" aria-hidden="true">Subsidy360 • Economics Project</div>

      {toast && (
        <div className={`s360-toast ${toast.kind === "err" ? "err" : "ok"}`} role="status" aria-live="polite">
          <span aria-hidden="true">{toast.kind === "err" ? "⚠" : "✓"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      <header className="strip">
        <div className="strip-in">
          <a
            href="#overview"
            className="logo"
            aria-label="Subsidy360 — Return to Overview"
            onClick={(e) => { e.preventDefault(); go("overview"); }}
          >
            <b>SUBSIDY<em>360</em></b><span>Catalogue</span>
          </a>
          <nav className="nav-d" aria-label="Primary">
            {NAV.map(([k, l]) => <button key={k} data-nav={k} className={tab === k ? "on" : ""} onClick={() => go(k)}>{l}</button>)}
          </nav>
          <button type="button" id="tour-guide-btn" className="s360-guide-btn" aria-label="Open interactive guide">
            <span aria-hidden="true">🧭</span>
            <span className="s360-guide-label">Guide</span>
          </button>
          <button
            type="button"
            className="burger"
            onClick={() => setMenu(m => !m)}
            aria-label="Toggle menu"
            aria-expanded={menu}
            aria-controls="mobile-nav"
          >
            {menu ? "✕" : "☰"}
          </button>
        </div>
      </header>

      {menu && (
        <nav id="mobile-nav" className="nav-m" aria-label="Mobile">
          {NAV.map(([k, l]) => <button key={k} data-nav={k} className={tab === k ? "on" : ""} onClick={() => go(k)}>{l}</button>)}
        </nav>
      )}

      <div className="ticker" aria-hidden="true">
        <div className="ticker-in"><b>LIVE INDEX</b> ▪ {tickerTxt}<b>LIVE INDEX</b> ▪ {tickerTxt}</div>
      </div>

      <main key={tourReset} className="shell">
        {prevEntry && tab !== "overview" && (
          <div className="s360-backbar">
            <button type="button" className="btn sec" style={{ minHeight: 44, padding: "8px 14px" }} onClick={goBack}>
              ← Back to {TAB_LABELS[prevEntry.tab] || "Previous page"}
            </button>
          </div>
        )}
        <CatalogueGate>{view}</CatalogueGate>
      </main>

      <footer className="foot">
        <div className="shell" style={{ padding: 0, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div style={{ maxWidth: 640 }}>
            <div className="mono" style={{ letterSpacing: ".18em", color: "var(--muted)", fontSize: 11 }}>
              © {new Date().getFullYear()} SUBSIDY360 • ECONOMICS PROJECT
            </div>
            <div style={{ marginTop: 6 }}>
              Evidence-first interface for navigating government schemes. Not affiliated with the Government of India. Verify all details on official portals.
            </div>
            <div className="foot-links">
              {[["overview", "Overview"], ["story", "Family Story"], ["discover", "Discover"], ["eligibility", "Eligibility"], ["compare", "Compare"], ["money", "Public Money"], ["live", "Live Audience"], ["screen", "Projector Screen"], ["about", "About"]].map(([k, l]) => (
                <button key={k} type="button" onClick={() => go(k)}>{l}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              className="s360-restart-link"
              onClick={() => window.Subsidy360Tour?.start()}
            >
              Show guide again
            </button>
            <button type="button" className="btn ghost" onClick={() => setMethod(true)}>Data methodology</button>
          </div>
        </div>
      </footer>

      {method && <MethodologyDrawer onClose={() => setMethod(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <CatalogueProvider>
      <Shell />
    </CatalogueProvider>
  );
}
