import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from "recharts";
import { BUDGET_TREND, SECTOR_SPLIT } from "../data/publicMoney.js";
import { useCatalogue } from "../context/CatalogueContext.jsx";
import { fmtCr, fmtL } from "../engine/format.js";

function FollowTheRupeeSankey({ rows }) {
  const [hoveredId, setHoveredId] = useState(null);

  const layout = useMemo(() => {
    if (!rows || !rows.length) return null;
    const W = 780;
    const H = 290;
    const topPad = 24;
    const rowGap = 14;
    const totalAvailH = H - topPad * 2 - rowGap * (rows.length - 1);
    const totalBe = rows.reduce((s, r) => s + (r.be || 0), 0) || 1;

    // Enforce minimum bar height of 18px so smaller allocations stay legible & hoverable
    const rawHeights = rows.map(r => Math.max(18, (r.be / totalBe) * totalAvailH));
    const scale = totalAvailH / rawHeights.reduce((a, b) => a + b, 0);
    const heights = rawHeights.map(h => h * scale);

    const colX = [14, 210, 415, 595];
    const nodeW = 14;

    let curY = topPad;
    let srcSegY = topPad;
    const items = rows.map((r, i) => {
      const h = heights[i];
      const y = curY;
      const srcY = srcSegY;
      curY += h + rowGap;
      srcSegY += h;
      return { ...r, h, y, srcY };
    });
    const rootH = items.reduce((s, it) => s + it.h, 0);

    const ribbonPath = (x1, y1, x2, y2, h) => {
      const cx1 = x1 + (x2 - x1) * 0.5;
      const cx2 = x2 - (x2 - x1) * 0.5;
      return `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2} L${x2},${y2 + h} C${cx2},${y2 + h} ${cx1},${y1 + h} ${x1},${y1 + h} Z`;
    };

    return { W, H, topPad, rootH, colX, nodeW, items, ribbonPath, totalBe };
  }, [rows]);

  if (!layout) return null;
  const activeItem = layout.items.find(it => it.schemeId === hoveredId) || null;
  const shortLabel = (str, max = 26) => (str && str.length > max ? `${str.slice(0, max - 1)}…` : str);

  return (
    <div>
      <div style={{ overflowX: "auto" }}>
        <svg
          viewBox={`0 0 ${layout.W} ${layout.H}`}
          style={{ width: "100%", minWidth: 560, height: "auto", display: "block" }}
          role="img"
          aria-label="Follow the Rupee flow from Union Budget through Ministries and Schemes to Beneficiary outcomes"
          onMouseLeave={() => setHoveredId(null)}
        >
          {/* Flows (Col 0 -> Col 1 -> Col 2 -> Col 3) */}
          {layout.items.map((it) => {
            const isActive = hoveredId === it.schemeId;
            const isDim = hoveredId != null && !isActive;
            const opacity = isActive ? 0.62 : isDim ? 0.14 : 0.34;
            return (
              <g
                key={it.schemeId}
                onMouseEnter={() => setHoveredId(it.schemeId)}
                style={{ cursor: "pointer" }}
              >
                <path
                  className="recharts-sankey-link"
                  d={layout.ribbonPath(layout.colX[0] + layout.nodeW, it.srcY, layout.colX[1], it.y, it.h)}
                  fill="#7B9B7D"
                  fillOpacity={opacity}
                />
                <path
                  className="recharts-sankey-link"
                  d={layout.ribbonPath(layout.colX[1] + layout.nodeW, it.y, layout.colX[2], it.y, it.h)}
                  fill="#7B9B7D"
                  fillOpacity={opacity}
                />
                <path
                  className="recharts-sankey-link"
                  d={layout.ribbonPath(layout.colX[2] + layout.nodeW, it.y, layout.colX[3], it.y, it.h)}
                  fill="#7B9B7D"
                  fillOpacity={opacity}
                />
              </g>
            );
          })}

          {/* Root node */}
          <rect x={layout.colX[0]} y={layout.topPad} width={layout.nodeW} height={layout.rootH} rx={2} fill="#1F3B2E" />
          <text x={layout.colX[0] + layout.nodeW + 7} y={layout.topPad + layout.rootH / 2 - 7} fontSize={11} fontWeight={700} fill="var(--paper)">
            Union Budget
          </text>
          <text x={layout.colX[0] + layout.nodeW + 7} y={layout.topPad + layout.rootH / 2 + 8} fontSize={10.5} fill="var(--muted)" className="mono">
            {fmtCr(layout.totalBe)}
          </text>

          {/* Ministry, Scheme, Outcome nodes + labels */}
          {layout.items.map((it) => {
            const isActive = hoveredId === it.schemeId;
            const nodeFill = isActive ? "#15662f" : "#1B7F3B";
            const midY = it.y + it.h / 2;
            return (
              <g key={`nodes-${it.schemeId}`} onMouseEnter={() => setHoveredId(it.schemeId)} style={{ cursor: "pointer" }}>
                <rect x={layout.colX[1]} y={it.y} width={layout.nodeW} height={it.h} rx={2} fill={nodeFill} />
                <text x={layout.colX[1] + layout.nodeW + 7} y={midY} dominantBaseline="central" fontSize={11} fontWeight={600} fill="var(--paper)">
                  {shortLabel(it.ministry, 25)}
                </text>

                <rect x={layout.colX[2]} y={it.y} width={layout.nodeW} height={it.h} rx={2} fill={nodeFill} />
                <text x={layout.colX[2] + layout.nodeW + 7} y={midY} dominantBaseline="central" fontSize={11} fontWeight={700} fill="var(--paper)">
                  {it.short}
                </text>

                <rect x={layout.colX[3]} y={it.y} width={layout.nodeW} height={it.h} rx={2} fill={nodeFill} />
                <text x={layout.colX[3] + layout.nodeW + 7} y={midY} dominantBaseline="central" fontSize={11} fontWeight={600} fill="var(--paper)">
                  {shortLabel(it.outcomeLabel || it.short, 24)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 6, background: "var(--bg2)", border: "1px solid var(--line)", fontSize: 12, color: "var(--txt)", minHeight: 36, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
        {activeItem ? (
          <>
            <span><b>{activeItem.short}</b> · {activeItem.ministry} → {activeItem.outcomeLabel}</span>
            <span className="mono" style={{ color: "#1B7F3B", fontWeight: 700 }}>BE FY 2025-26: {fmtCr(activeItem.be)}</span>
          </>
        ) : (
          <span style={{ color: "var(--muted)" }}>Hover or tap any flow band to inspect ministry → scheme → beneficiary allocation.</span>
        )}
      </div>
    </div>
  );
}

export function PublicMoney({ openMethod, go }) {
  const { schemes: SCHEMES, budget, facets, economicCosts } = useCatalogue();
  const [selectedMapState, setSelectedMapState] = useState("All India (Central)");
  const [mapQuery, setMapQuery] = useState("");
  // Prefer figures from the budget connector; fall back to what each record states.
  const withAlloc = SCHEMES
    .map(s => ({ s, a: budget.bySchemeId.get(s.id) || s.allocationCr }))
    .filter(x => x.a && x.a.be != null)
    .sort((x, y) => y.a.be - x.a.be)
    .slice(0, 25);
  const trend = budget.trend.length ? budget.trend : BUDGET_TREND;
  const split = budget.sectorSplit.length ? budget.sectorSplit : SECTOR_SPLIT;
  const byMinistry = [...facets.ministries].slice(0, 8);
  const demoBudgets = budget.demoBudgets || [];

  const costPerBen = demoBudgets.map((d) => {
    const inrTotal = (d.be || 0) * 1e7; // ₹ Crore -> ₹
    const perBen = d.beneficiaries > 0 ? Math.round(inrTotal / d.beneficiaries) : 0;
    return {
      id: d.schemeId,
      name: d.short,
      perBeneficiary: perBen,
      be: d.be,
      rePrev: d.rePrev24_25,
      actualPrev: d.actualPrev23_24,
      beneficiaryLabel: d.beneficiaryLabel,
      unitBasis: d.unitBasis,
      isAnnualFlow: d.isAnnualFlow !== false,
      sourceUrl: d.sourceUrl,
    };
  });
  const annualUnitCompare = costPerBen.filter(c => c.isAnnualFlow);
  const riskPoolSchemes = costPerBen.filter(c => !c.isAnnualFlow);

  const stateMapRows = economicCosts?.byState || [];
  const filteredStates = useMemo(() => {
    const q = mapQuery.trim().toLowerCase();
    return q ? stateMapRows.filter(r => r.state.toLowerCase().includes(q)) : stateMapRows;
  }, [stateMapRows, mapQuery]);

  const activeStateRow = useMemo(
    () => stateMapRows.find(r => r.state === selectedMapState) || stateMapRows[0] || null,
    [stateMapRows, selectedMapState]
  );

  const activeStateSchemes = useMemo(() => {
    if (!activeStateRow) return [];
    const target = activeStateRow.state;
    return SCHEMES
      .filter(s => {
        if (!s.economicCost || s.economicCost.govSubsidyINR == null) return false;
        return target === "All India (Central)"
          ? s.states === "all"
          : (Array.isArray(s.states) && s.states.includes(target));
      })
      .sort((a, b) => (b.economicCost.govSubsidyINR || 0) - (a.economicCost.govSubsidyINR || 0))
      .slice(0, 8);
  }, [SCHEMES, activeStateRow]);
  return (
    <div className="fadein" style={{ padding: "34px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "baseline" }}>
        <div>
          <div className="eyebrow gold" style={{ marginBottom: 10 }}>Public Money</div>
          <h2 className="sec">Where scheme money is budgeted</h2>
        </div>
        <button className="btn ghost" onClick={openMethod}>Data methodology →</button>
      </div>
      <p className="sub" style={{ fontSize: 13.5, margin: "8px 0 20px" }}>
        BE = Budget Estimate · RE = Revised Estimate · Actual = actual expenditure. An allocation is never restated as sanctioned, released or utilised unless the source reports it.
      </p>

      <div id="tour-public-money" className="grid-public-money">
        <div id="tour-public-money-top" className="panel" style={{ padding: 20 }}>
          <div className="tt" style={{ marginBottom: 4 }}>BE by scheme, FY 2025-26 (₹ crore)</div>
          <div style={{ height: Math.max(300, Math.min(withAlloc.length * 30, 480)), marginTop: 10 }}>
            <ResponsiveContainer>
              <BarChart
                data={withAlloc.map(({ s, a }) => ({
                  n: s.short.length > 20 ? `${s.short.slice(0, 18)}…` : s.short,
                  full: s.short,
                  BE: a.be,
                }))}
                layout="vertical"
                margin={{ top: 0, right: 24, left: 10, bottom: 0 }}
              >
                <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fill: "var(--muted2)", fontSize: 10.5 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="n" width={145} tick={{ fill: "var(--muted)", fontSize: 10.5, fontFamily: "IBM Plex Mono" }} axisLine={{ stroke: "var(--line)" }} tickLine={false} />
                <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 4, fontSize: 12 }} labelFormatter={(_l, p) => p?.[0]?.payload?.full || _l} formatter={v => [`₹${v.toLocaleString("en-IN")} Cr`, "BE 2025-26"]} cursor={{ fill: "rgba(123,155,125,.1)" }} />
                <Bar dataKey="BE" fill="var(--em)" radius={[0, 2, 2, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ fontSize: 11.5, color: "var(--muted2)", marginTop: 8 }}>RE and Actuals for FY 2025-26: <span className="badge b-nr">! Not reported</span></div>
        </div>

        <div className="panel" style={{ padding: 20 }}>
          <div className="tt" style={{ marginBottom: 4 }}>Where the money goes — sector split of listed BE</div>
          <div style={{ height: 240, marginTop: 6 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={split} dataKey="v" nameKey="name" innerRadius="55%" outerRadius="82%" paddingAngle={2} stroke="var(--bg)">
                  {split.map(e => <Cell key={e.name} fill={e.c} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 4, fontSize: 12 }} formatter={v => `₹${v.toLocaleString("en-IN")} Cr`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {split.map(e => (
              <div key={e.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: "var(--muted)" }}><span style={{ display: "inline-block", width: 9, height: 9, background: e.c, borderRadius: 2, marginRight: 8 }} />{e.name}</span>
                <span className="mono" style={{ color: "var(--txt)" }}>₹{e.v.toLocaleString("en-IN")} Cr</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel" style={{ padding: 20, marginTop: 14 }}>
        <div className="tt" style={{ marginBottom: 10 }}>Where the money goes — schemes indexed per department</div>
        {byMinistry.map(m => (
          <div key={m.value} className="kv">
            <span className="k" style={{ fontSize: 12.5 }}>{m.label}</span>
            <span className="v mono" style={{ fontSize: 12, color: "var(--cy)" }}>{m.n} scheme{m.n === 1 ? "" : "s"}</span>
          </div>
        ))}
        <div style={{ marginTop: 10, fontSize: 11.5, color: "var(--muted2)" }}>
          Department allocations load from budget packs; where a pack does not report a department total it stays <span className="badge b-nr">! Not reported</span> rather than being derived from scheme figures.
        </div>
      </div>

      <div className="panel" style={{ padding: 20, marginTop: 14 }}>
        <div className="tt" style={{ marginBottom: 4 }}>Scheme-basket trend — BE vs RE vs Actual (₹ '000 crore)</div>
        <p style={{ fontSize: 11.5, color: "var(--muted2)", marginBottom: 10 }}>Lines stop where the underlying figure is not yet reported — gaps are honest, not missing data errors.</p>
        <div style={{ height: 260 }}>
          <ResponsiveContainer>
            <LineChart data={trend} margin={{ top: 6, right: 18, left: 6, bottom: 0 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
              <XAxis dataKey="fy" tick={{ fill: "var(--muted)", fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={{ stroke: "var(--line)" }} tickLine={false} />
              <YAxis tick={{ fill: "var(--muted2)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 4, fontSize: 12 }} formatter={(v, n) => [v == null ? "Not reported" : `₹${v}k Cr`, n]} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="be" name="BE" stroke="#C2A66C" strokeWidth={2} dot={{ r: 3 }} connectNulls={false} />
              <Line type="monotone" dataKey="re" name="RE" stroke="#7B9B7D" strokeWidth={2} dot={{ r: 3 }} connectNulls={false} />
              <Line type="monotone" dataKey="actual" name="Actual" stroke="var(--em)" strokeWidth={2} dot={{ r: 3 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 10 }}>
          {trend.filter(t => t.actual != null).map(t => (
            <div key={t.fy} style={{ fontSize: 12, color: "var(--muted)" }}>
              FY {t.fy} utilisation vs BE: <span className="mono" style={{ color: "var(--em)", fontWeight: 600 }}>{Math.round((t.actual / t.be) * 100)}%</span>
            </div>
          ))}
          <div style={{ fontSize: 12, color: "var(--muted2)" }}>Utilisation shown only where Actuals exist.</div>
        </div>
      </div>

      {/* Follow the Rupee Sankey + Cost per Beneficiary (4 Demo Schemes) */}
      {demoBudgets.length > 0 && (
        <div className="panel" style={{ padding: 20, marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
            <div>
              <div className="eyebrow gold" style={{ marginBottom: 4 }}>Follow the Rupee · FY 2025-26</div>
              <h3 className="sec" style={{ fontSize: 19 }}>Union Budget → Ministry → Scheme → Beneficiary</h3>
            </div>
            <a href="https://www.indiabudget.gov.in/" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: "var(--cy)", textDecoration: "underline", fontWeight: 600 }}>
              Source: indiabudget.gov.in ↗
            </a>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 12 }}>
            Flows show FY 2025-26 Budget Estimates (₹ crore) across India's 4 flagship demonstration schemes.
          </p>
          <FollowTheRupeeSankey rows={demoBudgets} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 8, marginTop: 12 }}>
            {costPerBen.map(c => (
              <div key={c.id} style={{ padding: 10, borderRadius: 6, background: "var(--bg2)", border: "1px solid var(--line)", fontSize: 12 }}>
                <div style={{ fontWeight: 700, color: "var(--paper)" }}>{c.name}</div>
                <div className="mono" style={{ fontSize: 11.5, color: "#1B7F3B" }}>BE 25-26: {fmtCr(c.be)}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>RE 24-25: {fmtCr(c.rePrev)} · Actual 23-24: {fmtCr(c.actualPrev)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {annualUnitCompare.length > 0 && (
        <div className="panel" style={{ padding: 20, marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
            <div>
              <div className="eyebrow em" style={{ marginBottom: 4 }}>Unit Economics Comparison · Annual Flow Basis</div>
              <h3 className="sec" style={{ fontSize: 19 }}>Annual Budget Outlay per Annual Beneficiary (FY 2025-26 BE)</h3>
            </div>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 12 }}>
            Compares schemes with matching annual flow denominators (annual FY 2025-26 BE ÷ annual beneficiaries/completions). Multi-year risk-pooled insurance is shown separately below to avoid mixing annual flows with cumulative card counts.
          </p>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={annualUnitCompare} margin={{ top: 8, right: 16, left: 10, bottom: 4 }}>
                <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--paper)", fontSize: 11.5 }} />
                <YAxis tickFormatter={(v) => v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`} tick={{ fill: "var(--muted2)", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 6, fontSize: 12 }}
                  formatter={(v, _n, p) => [`₹${Number(v).toLocaleString("en-IN")} / beneficiary (${p.payload.unitBasis || "annual"})`, p.payload.beneficiaryLabel]}
                />
                <Bar dataKey="perBeneficiary" fill="#1B7F3B" radius={[4, 4, 0, 0]} maxBarSize={54} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
            {annualUnitCompare.map(c => (
              <a key={c.id} href={c.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: "var(--cy)", textDecoration: "underline" }}>
                {c.name}: ₹{c.perBeneficiary.toLocaleString("en-IN")} ({c.beneficiaryLabel}) ↗
              </a>
            ))}
          </div>
          {riskPoolSchemes.length > 0 && (
            <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 6, background: "var(--bg2)", border: "1px solid var(--line)", fontSize: 12.5, color: "var(--txt)" }}>
              {riskPoolSchemes.map(c => (
                <div key={c.id}>
                  <b>{c.name} ({c.unitBasis}):</b> Central FY 2025-26 BE is <b>{fmtCr(c.be)}</b> (~₹{c.perBeneficiary.toLocaleString("en-IN")}/eligible family/yr Central 60% share across {c.beneficiaryLabel}). Not plotted on the direct-grant bar scale because health insurance pools risk rather than disbursing cash to every enrolled cardholder.{" "}
                  <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--cy)", textDecoration: "underline" }}>Official portal ↗</a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Economic Cost & Subsidy Map across all 4,670 schemes */}
      {economicCosts?.meta && (
        <div className="panel" style={{ padding: 20, marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            <div>
              <div className="eyebrow gold" style={{ marginBottom: 4 }}>Catalogue-Wide Economic Cost Map</div>
              <h3 className="sec" style={{ fontSize: 19 }}>Stored Subsidy Caps, Rates &amp; Citizen Economic Cost (All {economicCosts.meta.totalSchemes.toLocaleString("en-IN")} Schemes)</h3>
            </div>
            <span className="badge b-verified">Generated {economicCosts.meta.generatedAt}</span>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 14 }}>
            Deterministic extraction from published scheme rules and Union Budget packs: computes reference project cost, government subsidy ceiling, and net citizen out-of-pocket cost without inventing missing figures.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 170px), 1fr))", gap: 10, marginBottom: 16 }}>
            {[
              ["Total Schemes Mapped", economicCosts.meta.totalSchemes.toLocaleString("en-IN"), "Central + 36 States/UTs"],
              ["Quantified Economic Costs", economicCosts.meta.withCalculatedCost.toLocaleString("en-IN"), `${economicCosts.meta.withMaxBenefit.toLocaleString("en-IN")} ₹ caps · ${economicCosts.meta.withRate.toLocaleString("en-IN")} % rates`],
              ["Reported Union BE", fmtCr(economicCosts.meta.totalFiscalOutlayCr), "FY 2025-26 budget lines"],
              ["Jurisdictions Mapped", String(stateMapRows.length), "Central + States/UTs"],
            ].map(([lbl, val, sub]) => (
              <div key={lbl} style={{ padding: "12px 14px", borderRadius: 6, background: "var(--bg2)", border: "1px solid var(--line)" }}>
                <div className="tt" style={{ fontSize: 10.5 }}>{lbl}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: "var(--paper)", marginTop: 2 }}>{val}</div>
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{sub}</div>
              </div>
            ))}
          </div>

          {/* Instrument Breakdown Chart */}
          {(economicCosts.byInstrument || []).length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <div className="tt" style={{ marginBottom: 8 }}>Schemes &amp; Average Subsidy Share by Instrument</div>
              <div style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={economicCosts.byInstrument.slice(0, 8).map(d => ({
                      n: d.instrument.length > 22 ? `${d.instrument.slice(0, 20)}…` : d.instrument,
                      full: d.instrument,
                      count: d.schemeCount,
                      share: d.avgSubsidySharePct,
                    }))}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{ fill: "var(--muted2)", fontSize: 10.5 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="n" width={155} tick={{ fill: "var(--muted)", fontSize: 10.5, fontFamily: "IBM Plex Mono" }} axisLine={{ stroke: "var(--line)" }} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 4, fontSize: 12 }}
                      labelFormatter={(_l, p) => p?.[0]?.payload?.full || _l}
                      formatter={(v, _n, p) => [`${Number(v).toLocaleString("en-IN")} schemes (avg ${p.payload.share ?? "—"}% gov share)`, "Instrument"]}
                    />
                    <Bar dataKey="count" fill="#1B7F3B" radius={[0, 3, 3, 0]} maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Interactive State / UT Map Selector */}
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
              <div className="tt">State &amp; UT Economic Cost Map (Click a jurisdiction to inspect)</div>
              <input
                type="text"
                className="txt"
                style={{ width: "min(100%, 240px)", padding: "6px 10px", fontSize: 12.5 }}
                placeholder="Filter state / UT..."
                value={mapQuery}
                onChange={e => setMapQuery(e.target.value)}
                aria-label="Filter state in economic cost map"
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 155px), 1fr))", gap: 8, maxHeight: 240, overflowY: "auto", paddingRight: 4, marginBottom: 14 }}>
              {filteredStates.map(row => {
                const isSel = activeStateRow?.state === row.state;
                return (
                  <button
                    key={row.state}
                    type="button"
                    onClick={() => setSelectedMapState(row.state)}
                    style={{
                      textAlign: "left",
                      padding: "9px 11px",
                      borderRadius: 6,
                      border: isSel ? "2px solid var(--em)" : "1px solid var(--line)",
                      background: isSel ? "var(--panel2)" : "var(--bg2)",
                      cursor: "pointer",
                      minHeight: 44,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 12, color: "var(--paper)", lineHeight: 1.25 }}>{row.state}</div>
                    <div className="mono" style={{ fontSize: 11, color: "#1B7F3B", marginTop: 3 }}>
                      {row.schemeCount} schemes · {row.quantifiedCount} costed
                    </div>
                  </button>
                );
              })}
            </div>

            {activeStateRow && (
              <div style={{ padding: 14, borderRadius: 6, background: "var(--bg2)", border: "1px solid var(--line2)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "var(--paper)" }}>{activeStateRow.state}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      {activeStateRow.schemeCount} schemes · {activeStateRow.quantifiedCount} with quantified ₹ caps · {activeStateRow.rateCount} with % rates
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                    <span className="badge b-official">
                      Median cap: {activeStateRow.medianMaxBenefitL != null ? fmtL(activeStateRow.medianMaxBenefitL) : "Not reported"}
                    </span>
                    <span className="badge b-verified">
                      Avg gov share: {activeStateRow.avgSubsidySharePct != null ? `${activeStateRow.avgSubsidySharePct}%` : "Not reported"}
                    </span>
                  </div>
                </div>

                {activeStateSchemes.length > 0 && (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid var(--line)", textAlign: "left", color: "var(--muted)" }}>
                          <th style={{ padding: "6px 8px 6px 0" }}>Scheme</th>
                          <th style={{ padding: "6px 8px" }}>Instrument</th>
                          <th style={{ padding: "6px 8px" }}>Ref. Cost</th>
                          <th style={{ padding: "6px 8px" }}>Gov Subsidy</th>
                          <th style={{ padding: "6px 0 6px 8px" }}>Net Citizen Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeStateSchemes.map(sc => {
                          const ec = sc.economicCost;
                          return (
                            <tr key={sc.id} style={{ borderBottom: "1px solid var(--line)" }}>
                              <td style={{ padding: "7px 8px 7px 0" }}>
                                {go ? (
                                  <button
                                    type="button"
                                    onClick={() => go("intel", sc.id)}
                                    style={{ background: "none", border: "none", padding: 0, color: "var(--cy)", textDecoration: "underline", cursor: "pointer", textAlign: "left", font: "inherit", fontWeight: 600 }}
                                  >
                                    {sc.short}
                                  </button>
                                ) : sc.short}
                              </td>
                              <td style={{ padding: "7px 8px", color: "var(--muted)" }}>{ec.benefitType}</td>
                              <td className="mono" style={{ padding: "7px 8px" }}>₹{Number(ec.referenceCostINR).toLocaleString("en-IN")}</td>
                              <td className="mono" style={{ padding: "7px 8px", color: "#1B7F3B", fontWeight: 600 }}>₹{Number(ec.govSubsidyINR).toLocaleString("en-IN")}</td>
                              <td className="mono" style={{ padding: "7px 0 7px 8px" }}>₹{Number(ec.netCostINR).toLocaleString("en-IN")}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
