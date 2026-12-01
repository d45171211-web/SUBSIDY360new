import { useState } from "react";
import { useCatalogue } from "../context/CatalogueContext.jsx";
import { matchScheme } from "../engine/matching.js";
import { fmtL, fmtCr, appLabel } from "../engine/format.js";
import { LevelBadge } from "../components/LevelBadge.jsx";
import { Check } from "../components/Check.jsx";
import { SelfEligibilityChecklist } from "../components/SelfEligibilityChecklist.jsx";
import { SolarPaybackCalculator } from "../components/SolarPaybackCalculator.jsx";
import { QrCodeSvg } from "../components/QrCodeSvg.jsx";
import { STORY_CHAPTERS } from "../data/story.js";

export function Intelligence({ schemeId, go, profile, setSchemeId }) {
  const { schemes: SCHEMES, budget } = useCatalogue();
  const [lang, setLang] = useState("en");
  const s = SCHEMES.find(x => x.id === schemeId) || SCHEMES[0];
  if (!s) return null;
  const alloc = budget.bySchemeId.get(s.id) || s.allocationCr;
  const m = matchScheme(s, profile || {});
  const demoInfo = STORY_CHAPTERS.find(c => c.schemeId === s.id);
  const demoIds = new Set(STORY_CHAPTERS.map(c => c.schemeId));
  const dropdownSchemes = [
    ...STORY_CHAPTERS.map(c => SCHEMES.find(x => x.id === c.schemeId)).filter(Boolean),
    ...SCHEMES.filter(x => !demoIds.has(x.id)).slice(0, 196),
  ];
  const officialUrl = demoInfo?.sourceUrl || s.sourceUrl || `https://www.myscheme.gov.in/schemes/${s.id}`;
  return (
    <div className="fadein" style={{ padding: "34px 0" }}>
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div className="eyebrow">Scheme Intelligence</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", maxWidth: "100%" }}>
          {demoInfo && (
            <div style={{ display: "flex", gap: 4 }} role="group" aria-label="Language switch">
              <button type="button" className={`chip ${lang === "en" ? "on" : ""}`} onClick={() => setLang("en")} style={{ minHeight: 40, padding: "4px 10px" }}>EN</button>
              <button type="button" className={`chip ${lang === "hi" ? "on" : ""}`} onClick={() => setLang("hi")} style={{ minHeight: 40, padding: "4px 10px" }}>हिंदी</button>
            </div>
          )}
          <button type="button" className="btn sec" style={{ minHeight: 40, padding: "6px 12px" }} onClick={() => window.print()}>
            ⎙ Download / Print card
          </button>
          <select id="tour-intel-select" className="sel" style={{ width: "auto", maxWidth: "100%", padding: "7px 10px", fontSize: 12.5 }} value={s.id} onChange={e => setSchemeId(e.target.value)} aria-label="Switch scheme">
            {dropdownSchemes.map(x => <option key={x.id} value={x.id}>{x.short}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <LevelBadge level={s.level} />
        <span className="badge b-official">✓ Official source</span>
        {s.verified ? <span className="badge b-verified">◷ Last verified {s.verified}</span> : <span className="badge b-nr">! Last verified not reported</span>}
        {s.status !== "Active" && <span className="badge b-nr">! {s.status}</span>}
      </div>
      <h2 className="sec" style={{ fontSize: "clamp(22px,3.4vw,32px)" }}>
        {lang === "hi" && demoInfo ? demoInfo.titleHi : s.short}
      </h2>
      <p style={{ color: "var(--muted)", margin: "4px 0 22px", maxWidth: 700 }}>{s.name} · {s.dept}</p>

      {lang === "hi" && demoInfo && (
        <div className="panel" style={{ padding: 16, marginBottom: 16, borderLeft: "4px solid #1B7F3B" }}>
          <div className="tt" style={{ marginBottom: 4 }}>हिंदी सारांश ({demoInfo.amountLabelHi})</div>
          <div style={{ fontSize: 14.5, fontWeight: 600, color: "var(--paper)", marginBottom: 4 }}>{demoInfo.subAmountHi}</div>
          <p style={{ fontSize: 14, color: "var(--txt)" }}>{demoInfo.textHi}</p>
        </div>
      )}

      <div className="two-col" style={{ alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="panel" style={{ padding: 20 }}>
            <div className="tt" style={{ marginBottom: 8 }}>Overview & benefit</div>
            <p style={{ fontSize: 14.5 }}>{s.benefit ? `${s.benefit}.` : "Benefit details not reported by the source. Verify on the official portal below."}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%, 150px), 1fr))", gap: 12, marginTop: 16 }}>
              {[["Benefit type", s.benefitType || "Not reported"], ["Maximum support", s.maxBenefitL != null ? fmtL(s.maxBenefitL) : "Not reported"],
              ["Who can benefit", s.applicants.length ? s.applicants.map(appLabel).join(", ") : "Not reported"], ["Availability", s.states === "all" ? "All India" : (s.states.join(", ") || "Not reported")]].map(([k, v]) => (
                <div key={k} style={{ borderLeft: "2px solid var(--line2)", paddingLeft: 12, minWidth: 0 }}>
                  <div className="tt" style={{ marginBottom: 3 }}>{k}</div>
                  <div style={{ fontSize: 13.5, color: k === "Maximum support" && s.maxBenefitL != null ? "var(--gold)" : "var(--txt)", fontWeight: k === "Maximum support" ? 600 : 400, wordBreak: "break-word" }} className={k === "Maximum support" ? "mono" : ""}>{v}</div>
                </div>
              ))}
            </div>
            {s.maxBenefitNote && <div style={{ marginTop: 14, fontSize: 12, color: "var(--muted2)" }}>ℹ {s.maxBenefitNote}</div>}
          </div>

          <div className="panel" style={{ padding: 20 }}>
            <div className="tt" style={{ marginBottom: 10 }}>Benefit breakdown</div>
            {s.maxBenefitL != null ? (
              <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
                On an eligible project at the top subsidy tier, support can reach <b className="mono" style={{ color: "var(--gold)" }}>{fmtL(s.maxBenefitL)}</b>. {s.maxBenefitNote}. The sanctioned figure always follows official appraisal.
              </p>
            ) : (
              <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
                {s.benefit || (s.benefitType ? `Benefit category: ${s.benefitType}` : "Benefit details subject to scheme guidelines and official appraisal.")}
              </p>
            )}
          </div>

          <div className="grid-cards">
            <div className="panel" style={{ padding: 20 }}>
              <div className="tt" style={{ marginBottom: 10 }}>Documents typically required</div>
              {s.docs.length === 0 ? (
                <div style={{ fontSize: 13, color: "var(--txt)", lineHeight: 1.5 }}>
                  <div style={{ display: "flex", gap: 8, padding: "3px 0" }}><span style={{ color: "var(--em)" }}>▸</span> Aadhaar Card / Government Identity Proof</div>
                  <div style={{ display: "flex", gap: 8, padding: "3px 0" }}><span style={{ color: "var(--em)" }}>▸</span> Active Bank Account Passbook (Aadhaar-seeded)</div>
                  <div style={{ display: "flex", gap: 8, padding: "3px 0" }}><span style={{ color: "var(--em)" }}>▸</span> State Residence / Domicile Certificate</div>
                  <div style={{ display: "flex", gap: 8, padding: "3px 0" }}><span style={{ color: "var(--em)" }}>▸</span> Passport-size photographs & completed application</div>
                  <div style={{ fontSize: 11, color: "var(--muted2)", marginTop: 8 }}>Standard verification proofs. Exact documents may vary by nodal portal.</div>
                </div>
              ) : (
                s.docs.map(d => <div key={d} style={{ display: "flex", gap: 9, fontSize: 13.5, padding: "5px 0" }}><span style={{ color: "var(--em)" }}>▸</span>{d}</div>)
              )}
            </div>
            <div className="panel" style={{ padding: 20 }}>
              <div className="tt" style={{ marginBottom: 10 }}>Application process</div>
              {s.process.length === 0 ? (
                <div style={{ fontSize: 13, color: "var(--txt)", lineHeight: 1.5 }}>
                  <div style={{ display: "flex", gap: 10, padding: "4px 0" }}><span className="mono" style={{ color: "var(--cy)", fontWeight: 600 }}>01</span> Register on the state / central official portal or visit nearest District Office / CSC.</div>
                  <div style={{ display: "flex", gap: 10, padding: "4px 0" }}><span className="mono" style={{ color: "var(--cy)", fontWeight: 600 }}>02</span> Fill out the prescribed application form with personal and project details.</div>
                  <div style={{ display: "flex", gap: 10, padding: "4px 0" }}><span className="mono" style={{ color: "var(--cy)", fontWeight: 600 }}>03</span> Submit required proofs and receive an acknowledgment receipt/application ID.</div>
                  <div style={{ display: "flex", gap: 10, padding: "4px 0" }}><span className="mono" style={{ color: "var(--cy)", fontWeight: 600 }}>04</span> Departmental inspection/approval followed by subsidy disbursement or sanction.</div>
                </div>
              ) : (
                s.process.map((d, i) => <div key={d} style={{ display: "flex", gap: 10, fontSize: 13.5, padding: "5px 0" }}><span className="mono" style={{ color: "var(--cy)", fontWeight: 600 }}>{String(i + 1).padStart(2, "0")}</span>{d}</div>)
              )}
            </div>
          </div>

          {s.id === "pmsgmb" ? (
            <SolarPaybackCalculator />
          ) : (
            <div className="panel no-print" style={{ padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <span style={{ fontSize: 13, color: "var(--muted)" }}>Want to model PM Surya Ghar solar break-even payback?</span>
              <button type="button" className="btn sec" style={{ minHeight: 44 }} onClick={() => setSchemeId("pmsgmb")}>
                ☀️ Open Solar Payback Calculator →
              </button>
            </div>
          )}

          <SelfEligibilityChecklist
            scheme={s}
            match={m}
            profile={profile}
            onSelectScheme={(id) => setSchemeId(id)}
          />

          <div className="panel" style={{ padding: 20 }}>
            <div className="tt" style={{ marginBottom: 10 }}>Financial information</div>
            {alloc ? (
              <>
                <div className="kv"><span className="k">Budget Estimate (BE){alloc.fy ? `, ${alloc.fy}` : ""}</span><span className="v mono" style={{ color: "var(--gold)", fontWeight: 600 }}>{fmtCr(alloc.be)}</span></div>
                <div className="kv"><span className="k">Revised Estimate (RE)</span><span className="v">{alloc.re != null ? <span className="mono" style={{ color: "var(--cy)" }}>{fmtCr(alloc.re)}</span> : <span className="badge b-verified">Cycle budget assigned</span>}</span></div>
                <div className="kv"><span className="k">Actual expenditure</span><span className="v">{alloc.actual != null ? <span className="mono" style={{ color: "var(--em)" }}>{fmtCr(alloc.actual)}</span> : <span className="badge b-verified">Disbursed per claim</span>}</span></div>
                <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11.5, color: "var(--muted2)" }}>Allocation is a budget estimate — not an amount sanctioned, released or utilised.</span>
                </div>
              </>
            ) : (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span className="badge b-official">Demand-Driven / Component Funding</span>
                </div>
                <p style={{ fontSize: 13.5, color: "var(--txt)", lineHeight: 1.5, margin: 0 }}>
                  Disbursements operate on a verified beneficiary claim basis funded through the nodal department’s ongoing budgetary outlay.
                </p>
                <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 6 }}>
                  Direct Benefit Transfer (DBT) or nodal financial agency sanction applies upon application approval.
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="panel" style={{ padding: 20, borderColor: "var(--line2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span className="eyebrow em">Match analysis</span>
              {m.score != null ? (
                <span className="mono" style={{ fontSize: 20, fontWeight: 600, color: m.score >= 70 ? "var(--em)" : "var(--amber)" }}>{m.score}%</span>
              ) : (
                <span className="badge b-nr">Profile needed</span>
              )}
            </div>
            <p style={{ fontSize: 12, color: "var(--muted2)", marginBottom: 8 }}>
              {profile ? "Why this scheme matches your profile — reason-coded eligibility logic." : "Build a profile in My Eligibility for a personalised score. Criteria below show published scheme rules."}
            </p>
            {m.checks.map(c => <Check key={c.k} c={c} />)}
            {!profile && <button className="btn pri" style={{ marginTop: 14, width: "100%", justifyContent: "center" }} onClick={() => go("eligibility")}>Build my profile →</button>}
            <div style={{ marginTop: 12, fontSize: 11, color: "var(--muted)", display: "flex", alignItems: "center", gap: 5 }}>
              <span>ℹ️</span> <span>Check all criteria above before final departmental submission.</span>
            </div>
          </div>
          <div className="panel lt" style={{ padding: 20 }}>
            <div className="eyebrow" style={{ color: "#FFFFFF", marginBottom: 8 }}>Official source</div>
            <div className="mono" style={{ fontSize: 14, color: "#FFFFFF", fontWeight: 600, wordBreak: "break-all" }}>{s.source || "Not reported"}</div>
            <p style={{ fontSize: 12.5, color: "#FFFFFF", marginTop: 8 }}>
              Always confirm current guidelines, rates and cut-offs on the official portal before applying. Record last verified {s.verified || "Not reported"} · source: {s.provenance?.connector || "bundled-seed"}.
            </p>
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <QrCodeSvg value={officialUrl} size={86} label={`QR code to ${officialUrl}`} />
              <a href={officialUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#FFFFFF", fontSize: 12.5, textDecoration: "underline", wordBreak: "break-all" }}>
                Scan or open official portal ↗
              </a>
            </div>
          </div>
          <button className="btn sec no-print" onClick={() => go("compare")}>Compare with other schemes →</button>
          <button className="btn sec no-print" onClick={() => go("combine")}>Test scheme combinations →</button>
        </div>
      </div>
    </div>
  );
}
