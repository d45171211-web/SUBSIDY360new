import { useState, useMemo } from "react";
import { useCatalogue } from "../context/CatalogueContext.jsx";
import { STATES } from "../data/constants.js";
import { matchScheme } from "../engine/matching.js";
import { DEMO_SCHEME_IDS, DEMO_SCHEME_META, parseLiveQuery, submitLiveResponse } from "../engine/liveSession.js";

const OCCUPATIONS = [
  { id: "farmer", label: "🌾 Farmer / Cultivator", applicants: ["farmer", "household"] },
  { id: "household", label: "🏠 Household / Wage Worker", applicants: ["household", "worker"] },
  { id: "msme", label: "💼 Small Business / MSME", applicants: ["msme", "entrepreneur"] },
  { id: "student", label: "🎓 Student / Youth", applicants: ["student", "household"] },
];

const INCOMES = [
  { id: "u1", label: "Below ₹1 Lakh / yr" },
  { id: "u3", label: "₹1 – ₹3 Lakh / yr" },
  { id: "u8", label: "₹3 – ₹8 Lakh / yr" },
  { id: "u18", label: "Above ₹8 Lakh / yr" },
];

export function LiveAudience({ go }) {
  const { schemes: SCHEMES } = useCatalogue();
  const { session } = useMemo(parseLiveQuery, []);

  const [stateVal, setStateVal] = useState("");
  const [areaType, setAreaType] = useState("");
  const [income, setIncome] = useState("");
  const [occupation, setOccupation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [results, setResults] = useState(null);

  const demoSchemes = useMemo(() => {
    return DEMO_SCHEME_IDS
      .map(id => SCHEMES.find(s => s.id === id))
      .filter(Boolean);
  }, [SCHEMES]);

  const canSubmit = Boolean(stateVal && areaType && income && occupation) && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) {
      setErrorMsg("Please answer all 4 quick questions above.");
      return;
    }
    setErrorMsg("");
    setSubmitting(true);
    const occObj = OCCUPATIONS.find(o => o.id === occupation);
    const profile = {
      state: stateVal,
      areaType,
      income,
      applicants: occObj ? occObj.applicants : ["household"],
      applicant: occupation,
    };

    const evaluated = demoSchemes.map(s => {
      const m = matchScheme(s, profile);
      return { scheme: s, match: m };
    });

    const qualifiedIds = evaluated
      .filter(r => r.match.matchCategory === "likely" || r.match.score >= 65)
      .map(r => r.scheme.id);

    try {
      await submitLiveResponse(session, {
        state: stateVal,
        areaType,
        income,
        occupation,
        qualifiedIds,
      });
      setResults(evaluated);
      setSubmitted(true);
    } catch (e) {
      // Still show local personal evaluation even if network drops on stage
      setResults(evaluated);
      setSubmitted(true);
      setErrorMsg(`Saved locally (live sync error: ${e.message}).`);
    } finally {
      setSubmitting(false);
    }
  };

  const resetPhone = () => {
    setStateVal(""); setAreaType(""); setIncome(""); setOccupation("");
    setSubmitted(false); setResults(null); setErrorMsg("");
  };

  return (
    <div className="fadein" style={{ padding: "20px 0 40px", maxWidth: 540, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <span className="badge b-official">LIVE AUDIENCE · SESSION {session}</span>
        <button type="button" className="btn ghost" style={{ minHeight: 44 }} onClick={() => go("screen")}>
          Projector View →
        </button>
      </div>

      <h2 className="sec" style={{ fontSize: "clamp(22px, 5vw, 28px)", marginBottom: 6 }}>
        4-Tap Quick Scheme Check
      </h2>
      <p className="sub" style={{ fontSize: 14.5, marginBottom: 18 }}>
        No name, phone, or email is collected. Your anonymous answers update the room chart live.
      </p>

      {!submitted ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Q1: State */}
          <div className="panel" style={{ padding: 16 }}>
            <label className="tt" htmlFor="live-state-select" style={{ display: "block", marginBottom: 8 }}>
              1. YOUR STATE / UT
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
              {["Gujarat", "Maharashtra", "Uttar Pradesh", "Rajasthan", "Karnataka", "Delhi"].map(st => (
                <button
                  key={st}
                  type="button"
                  className={`chip ${stateVal === st ? "on" : ""}`}
                  style={{ minHeight: 44, padding: "8px 14px", fontSize: 14 }}
                  onClick={() => setStateVal(st)}
                >
                  {st}
                </button>
              ))}
            </div>
            <select
              id="live-state-select"
              className="sel"
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              style={{ minHeight: 46, fontSize: 16 }}
            >
              <option value="">Or select any State / UT…</option>
              {STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Q2: Rural / Urban */}
          <div className="panel" style={{ padding: 16 }}>
            <div className="tt" style={{ marginBottom: 8 }}>2. WHERE DO YOU LIVE?</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[["rural", "🌾 Rural / Village"], ["urban", "🏙️ Urban / City"]].map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  className={`btn ${areaType === id ? "pri" : "sec"}`}
                  style={{ minHeight: 52, justifyContent: "center", fontSize: 15 }}
                  onClick={() => setAreaType(id)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Q3: Income */}
          <div className="panel" style={{ padding: 16 }}>
            <div className="tt" style={{ marginBottom: 8 }}>3. ANNUAL HOUSEHOLD INCOME</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: 8 }}>
              {INCOMES.map(inc => (
                <button
                  key={inc.id}
                  type="button"
                  className={`btn ${income === inc.id ? "pri" : "sec"}`}
                  style={{ minHeight: 48, justifyContent: "center", fontSize: 14 }}
                  onClick={() => setIncome(inc.id)}
                >
                  {inc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q4: Occupation */}
          <div className="panel" style={{ padding: 16 }}>
            <div className="tt" style={{ marginBottom: 8 }}>4. PRIMARY OCCUPATION / ROLE</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
              {OCCUPATIONS.map(occ => (
                <button
                  key={occ.id}
                  type="button"
                  className={`btn ${occupation === occ.id ? "pri" : "sec"}`}
                  style={{ minHeight: 48, justifyContent: "flex-start", fontSize: 15 }}
                  onClick={() => setOccupation(occ.id)}
                >
                  {occ.label}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && <div className="s360-inline-err" role="alert">{errorMsg}</div>}

          <button
            type="button"
            className="btn pri"
            disabled={!canSubmit}
            onClick={handleSubmit}
            style={{ minHeight: 52, width: "100%", justifyContent: "center", fontSize: 16 }}
          >
            {submitting ? "Checking & sending…" : "Check My 4 Schemes →"}
          </button>
        </div>
      ) : (
        <div className="fadein" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="panel" style={{ padding: 18, borderLeft: "4px solid #1B7F3B" }}>
            <div style={{ fontWeight: 700, fontSize: 17, color: "var(--paper)", marginBottom: 4 }}>
              ✓ Response recorded for session {session}
            </div>
            <div style={{ fontSize: 13.5, color: "var(--muted)" }}>
              Based on {stateVal} · {areaType === "rural" ? "Rural" : "Urban"} · Informational screening only — always confirm on the official portal.
            </div>
          </div>

          {errorMsg && <div className="s360-inline-err" role="alert">{errorMsg}</div>}

          {(results || []).map(({ scheme, match }) => {
            const meta = DEMO_SCHEME_META[scheme.id] || {};
            const likely = match.matchCategory === "likely" || match.score >= 65;
            return (
              <div
                key={scheme.id}
                className="panel"
                style={{
                  padding: 16,
                  borderLeft: `4px solid ${likely ? "#1B7F3B" : "var(--amber)"}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 16, color: "var(--paper)" }}>
                    {meta.icon} {meta.short || scheme.short}
                  </span>
                  <span className={`badge ${likely ? "b-official" : "b-nr"}`}>
                    {likely ? `May qualify (${match.score}%)` : `Check criteria (${match.score}%)`}
                  </span>
                </div>
                <div style={{ fontSize: 13.5, color: "var(--txt)" }}>
                  {match.whyMatched[0] || match.checks.find(c => c.state !== "ok")?.note || scheme.benefit}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <a
                    href={meta.sourceUrl || scheme.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 12.5, color: "var(--cy)", textDecoration: "underline", fontWeight: 600 }}
                  >
                    Official portal ↗
                  </a>
                  <button type="button" className="btn ghost" style={{ minHeight: 44 }} onClick={() => go("intel", scheme.id)}>
                    Full dossier →
                  </button>
                </div>
              </div>
            );
          })}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            <button type="button" className="btn sec" style={{ minHeight: 44, flex: 1, justifyContent: "center" }} onClick={resetPhone}>
              Submit another answer
            </button>
            <button type="button" className="btn pri" style={{ minHeight: 44, flex: 1, justifyContent: "center" }} onClick={() => go("eligibility")}>
              Full 10-step check →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
