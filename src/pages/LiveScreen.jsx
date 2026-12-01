import { useState, useEffect, useMemo, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { QrCodeSvg } from "../components/QrCodeSvg.jsx";
import {
  DEMO_SCHEME_IDS,
  DEMO_SCHEME_META,
  parseLiveQuery,
  getBackendConfig,
  saveFirebaseUrl,
  fetchLiveResponses,
  resetLiveSession,
} from "../engine/liveSession.js";

export function LiveScreen({ go }) {
  const { session } = useMemo(parseLiveQuery, []);
  const [rows, setRows] = useState([]);
  const [cfg, setCfg] = useState(getBackendConfig);
  const [fbInput, setFbInput] = useState(() => cfg.firebaseUrl || "");
  const [statusMsg, setStatusMsg] = useState("");
  const [showSetup, setShowSetup] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchLiveResponses(session);
      setRows(data);
    } catch (e) {
      setStatusMsg(`Sync error: ${e.message}`);
    }
  }, [session]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 2500);
    let bc;
    try {
      bc = new BroadcastChannel(`s360_live_${session}`);
      bc.onmessage = refresh;
    } catch {}
    return () => {
      clearInterval(timer);
      bc?.close();
    };
  }, [refresh, session]);

  const joinUrl = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const dbParam = cfg.mode === "firebase" && cfg.firebaseUrl ? `&db=${encodeURIComponent(cfg.firebaseUrl)}` : "";
    return `${base}#live?s=${encodeURIComponent(session)}${dbParam}`;
  }, [session, cfg]);

  const total = rows.length;

  const schemeStats = useMemo(() => {
    return DEMO_SCHEME_IDS.map((id) => {
      const count = rows.filter(r => Array.isArray(r.qualifiedIds) && r.qualifiedIds.includes(id)).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        id,
        name: DEMO_SCHEME_META[id]?.short || id,
        pct,
        count,
      };
    });
  }, [rows, total]);

  const areaSplit = useMemo(() => {
    const rural = rows.filter(r => r.areaType === "rural").length;
    const urban = rows.filter(r => r.areaType === "urban").length;
    return [
      { label: "Rural", count: rural, pct: total ? Math.round((rural / total) * 100) : 0 },
      { label: "Urban", count: urban, pct: total ? Math.round((urban / total) * 100) : 0 },
    ];
  }, [rows, total]);

  const occSplit = useMemo(() => {
    const labels = { farmer: "Farmer", household: "Household / Worker", msme: "MSME / Business", student: "Student / Youth" };
    return Object.entries(labels).map(([k, lbl]) => {
      const count = rows.filter(r => r.occupation === k).length;
      return { label: lbl, count, pct: total ? Math.round((count / total) * 100) : 0 };
    });
  }, [rows, total]);

  const handleSaveFb = () => {
    saveFirebaseUrl(fbInput);
    setCfg(getBackendConfig());
    setStatusMsg("Backend updated. New QR code embeds this Firebase session.");
    refresh();
  };

  const handleReset = async () => {
    try {
      await resetLiveSession(session);
      setRows([]);
      setStatusMsg(`Session ${session} cleared.`);
    } catch (e) {
      setStatusMsg(`Reset error: ${e.message}`);
    }
  };

  const topStat = [...schemeStats].sort((a, b) => b.pct - a.pct)[0];

  return (
    <div className="fadein" style={{ padding: "24px 0 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div>
          <div className="eyebrow gold" style={{ marginBottom: 4 }}>PROJECTOR MODE · SESSION {session}</div>
          <h2 className="sec" style={{ fontSize: "clamp(22px, 3.5vw, 32px)" }}>
            Live Room Eligibility Dashboard
          </h2>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn sec" style={{ minHeight: 44 }} onClick={() => setShowSetup(s => !s)}>
            {showSetup ? "Hide Backend Setup" : `Backend: ${cfg.mode.toUpperCase()}`}
          </button>
          <button type="button" className="btn sec" style={{ minHeight: 44, color: "var(--red)" }} onClick={handleReset}>
            Reset session
          </button>
          <button type="button" className="btn pri" style={{ minHeight: 44 }} onClick={() => go("live")}>
            Open Phone View →
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="panel" style={{ padding: "10px 14px", marginBottom: 14, borderLeft: "4px solid #1B7F3B", fontSize: 13 }} role="status">
          {statusMsg}
        </div>
      )}

      {showSetup && (
        <div className="panel" style={{ padding: 18, marginBottom: 18, borderColor: "var(--line2)" }}>
          <div className="tt" style={{ marginBottom: 6 }}>MULTI-PHONE BACKEND SETUP (FIREBASE REALTIME DATABASE)</div>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>
            In <b>LOCAL</b> mode, responses sync across tabs on this device only. For 20+ phones on mobile data at Praxis, paste a free Firebase Realtime Database URL (e.g. <code>https://your-app-default-rtdb.firebaseio.com</code>) or set <code>VITE_FIREBASE_DB_URL</code>. The QR code automatically embeds it.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              type="url"
              className="txt"
              placeholder="https://your-project-default-rtdb.firebaseio.com"
              value={fbInput}
              onChange={(e) => setFbInput(e.target.value)}
              style={{ flex: 1, minWidth: "min(100%, 260px)" }}
            />
            <button type="button" className="btn pri" style={{ minHeight: 44 }} onClick={handleSaveFb}>Save URL</button>
          </div>
        </div>
      )}

      <div className="two-col" style={{ alignItems: "start" }}>
        {/* Left: Live Charts */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              <div>
                <div className="tt">% OF ROOM WHO MAY QUALIFY (4 DEMO SCHEMES)</div>
                {total > 0 && topStat && (
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#1B7F3B", marginTop: 4 }}>
                    “{topStat.pct}% of this room may qualify for {topStat.name}”
                  </div>
                )}
              </div>
              <span className="mono" style={{ fontSize: 22, fontWeight: 700, color: "var(--paper)" }}>
                {total} {total === 1 ? "response" : "responses"}
              </span>
            </div>

            <div style={{ height: 270 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={schemeStats} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "var(--paper)", fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "var(--muted)", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 6, fontSize: 12 }}
                    formatter={(v, _n, p) => [`${v}% (${p.payload.count}/${total})`, "May qualify"]}
                  />
                  <Bar dataKey="pct" radius={[4, 4, 0, 0]} maxBarSize={56}>
                    {schemeStats.map((_, i) => (
                      <Cell key={i} fill={["#1B7F3B", "#1F3B2E", "#49704E", "#A1824A"][i % 4]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid-cards">
            <div className="panel" style={{ padding: 18 }}>
              <div className="tt" style={{ marginBottom: 10 }}>RURAL VS URBAN SPLIT</div>
              {areaSplit.map(a => (
                <div key={a.label} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                    <span>{a.label}</span>
                    <span className="mono" style={{ fontWeight: 600 }}>{a.pct}% ({a.count})</span>
                  </div>
                  <div className="progress"><i style={{ width: `${a.pct}%` }} /></div>
                </div>
              ))}
            </div>

            <div className="panel" style={{ padding: 18 }}>
              <div className="tt" style={{ marginBottom: 10 }}>OCCUPATION SPLIT</div>
              {occSplit.map(o => (
                <div key={o.label} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}>
                    <span>{o.label}</span>
                    <span className="mono" style={{ fontWeight: 600 }}>{o.pct}% ({o.count})</span>
                  </div>
                  <div className="progress"><i style={{ width: `${o.pct}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Scannable QR Code Card */}
        <div className="panel" style={{ padding: 22, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14 }}>
          <div className="eyebrow em">SCAN WITH YOUR PHONE</div>
          <QrCodeSvg value={joinUrl} size={210} label={`Join live session ${session}`} />
          <div style={{ fontSize: 13, color: "var(--muted)", wordBreak: "break-all" }}>
            <a href={joinUrl} style={{ color: "var(--cy)", fontWeight: 600 }}>{joinUrl}</a>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted2)" }}>
            Anonymous screening via <code>matchScheme()</code> across PM Surya Ghar, Ayushman Bharat, PM-KISAN & PMAY-G.
          </div>
        </div>
      </div>
    </div>
  );
}
