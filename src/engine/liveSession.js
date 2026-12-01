/* Subsidy360 Live Audience Session Adapter (#live & #screen).
 * Privacy rule: stores ONLY anonymised answers + scheme match IDs (zero PII).
 * Supports:
 *   1) Firebase Realtime Database REST (via VITE_FIREBASE_DB_URL, ?db= param, or localStorage)
 *   2) Supabase REST (via VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY)
 *   3) Local multi-tab BroadcastChannel + localStorage fallback for zero-setup demos
 */

export const DEMO_SCHEME_IDS = ["pmsgmb", "ab-pmjay", "pm-kisan", "pmay-g"];

export const DEMO_SCHEME_META = {
  "pmsgmb": { short: "PM Surya Ghar", icon: "☀️", sourceUrl: "https://pmsuryaghar.gov.in/" },
  "ab-pmjay": { short: "Ayushman Bharat", icon: "🏥", sourceUrl: "https://pmjay.gov.in/" },
  "pm-kisan": { short: "PM-KISAN", icon: "🌾", sourceUrl: "https://pmkisan.gov.in/" },
  "pmay-g": { short: "PMAY-G", icon: "🏠", sourceUrl: "https://pmayg.nic.in/" },
};

const DB_STORAGE_KEY = "s360_live_firebase_url";
const LOCAL_PREFIX = "s360_live_session_";

export function parseLiveQuery() {
  const hash = window.location.hash || "";
  const qIdx = hash.indexOf("?");
  const hashParams = new URLSearchParams(qIdx >= 0 ? hash.slice(qIdx + 1) : "");
  const searchParams = new URLSearchParams(window.location.search || "");
  const session = (hashParams.get("s") || searchParams.get("s") || "PRAXIS26").replace(/[^a-zA-Z0-9_-]/g, "").toUpperCase() || "PRAXIS26";
  const dbParam = hashParams.get("db") || searchParams.get("db") || "";
  if (dbParam) {
    try { localStorage.setItem(DB_STORAGE_KEY, dbParam); } catch {}
  }
  return { session, dbFromUrl: dbParam };
}

export function getBackendConfig() {
  const envFb = (import.meta.env.VITE_FIREBASE_DB_URL || "").trim().replace(/\/+$/, "");
  let savedFb = "";
  try { savedFb = (localStorage.getItem(DB_STORAGE_KEY) || "").trim().replace(/\/+$/, ""); } catch {}
  const firebaseUrl = envFb || savedFb;
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const supabaseKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

  if (firebaseUrl) return { mode: "firebase", firebaseUrl };
  if (supabaseUrl && supabaseKey) return { mode: "supabase", supabaseUrl, supabaseKey };
  return { mode: "local" };
}

export function saveFirebaseUrl(url) {
  const clean = String(url || "").trim().replace(/\/+$/, "");
  try {
    if (clean) localStorage.setItem(DB_STORAGE_KEY, clean);
    else localStorage.removeItem(DB_STORAGE_KEY);
  } catch {}
  return clean;
}

function readLocal(session) {
  try {
    const raw = localStorage.getItem(LOCAL_PREFIX + session);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(session, rows) {
  try { localStorage.setItem(LOCAL_PREFIX + session, JSON.stringify(rows)); } catch {}
}

export async function submitLiveResponse(session, payload) {
  // Strip any unexpected fields; keep strictly anonymous aggregate inputs & matches
  const clean = {
    areaType: payload.areaType,
    income: payload.income,
    occupation: payload.occupation,
    state: payload.state,
    qualifiedIds: Array.isArray(payload.qualifiedIds) ? payload.qualifiedIds.filter(id => DEMO_SCHEME_IDS.includes(id)) : [],
    ts: Date.now(),
  };

  const cfg = getBackendConfig();
  if (cfg.mode === "firebase") {
    const res = await fetch(`${cfg.firebaseUrl}/sessions/${encodeURIComponent(session)}.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clean),
    });
    if (!res.ok) throw new Error(`Firebase error (${res.status})`);
    return { mode: "firebase" };
  }

  if (cfg.mode === "supabase") {
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/praxis_responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.supabaseKey,
        Authorization: `Bearer ${cfg.supabaseKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ session_code: session, payload: clean }),
    });
    if (!res.ok) throw new Error(`Supabase error (${res.status})`);
    return { mode: "supabase" };
  }

  const rows = [...readLocal(session), clean];
  writeLocal(session, rows);
  try {
    const bc = new BroadcastChannel(`s360_live_${session}`);
    bc.postMessage({ type: "update" });
    bc.close();
  } catch {}
  return { mode: "local" };
}

export async function fetchLiveResponses(session) {
  const cfg = getBackendConfig();
  if (cfg.mode === "firebase") {
    const res = await fetch(`${cfg.firebaseUrl}/sessions/${encodeURIComponent(session)}.json`);
    if (!res.ok) throw new Error(`Firebase fetch failed (${res.status})`);
    const obj = await res.json();
    return obj && typeof obj === "object" ? Object.values(obj) : [];
  }

  if (cfg.mode === "supabase") {
    const res = await fetch(
      `${cfg.supabaseUrl}/rest/v1/praxis_responses?session_code=eq.${encodeURIComponent(session)}&select=payload`,
      { headers: { apikey: cfg.supabaseKey, Authorization: `Bearer ${cfg.supabaseKey}` } }
    );
    if (!res.ok) throw new Error(`Supabase fetch failed (${res.status})`);
    const rows = await res.json();
    return Array.isArray(rows) ? rows.map(r => r.payload).filter(Boolean) : [];
  }

  return readLocal(session);
}

export async function resetLiveSession(session) {
  const cfg = getBackendConfig();
  if (cfg.mode === "firebase") {
    const res = await fetch(`${cfg.firebaseUrl}/sessions/${encodeURIComponent(session)}.json`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Reset failed (${res.status})`);
    return;
  }
  if (cfg.mode === "supabase") {
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/praxis_responses?session_code=eq.${encodeURIComponent(session)}`, {
      method: "DELETE",
      headers: { apikey: cfg.supabaseKey, Authorization: `Bearer ${cfg.supabaseKey}` },
    });
    if (!res.ok) throw new Error(`Reset failed (${res.status})`);
    return;
  }
  writeLocal(session, []);
  try {
    const bc = new BroadcastChannel(`s360_live_${session}`);
    bc.postMessage({ type: "update" });
    bc.close();
  } catch {}
}
