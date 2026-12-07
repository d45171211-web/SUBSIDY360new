import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend, Sankey } from "recharts";
import { BUDGET_TREND, SECTOR_SPLIT } from "../data/publicMoney.js";
import { useCatalogue } from "../context/CatalogueContext.jsx";
import { fmtCr } from "../engine/format.js";

function SankeyNode({ x, y, width, height, index, payload }) {
  const isLeft = x < 160;
  return (
    <g>
      <rect x={x} y={y} width={width} height={Math.max(height, 4)} fill={index === 0 ? "#1F3B2E" : "#1B7F3B"} rx={2} />
      <text
        x={isLeft ? x + width + 6 : x - 6}
        y={y + Math.max(height, 4) / 2}
        textAnchor={isLeft ? "start" : "end"}
        dominantBaseline="central"
        fontSize={11}
        fill="var(--paper)"
        fontWeight={600}
      >
        {payload.name}
      </text>
    </g>
  );
}

export function PublicMoney({ openMethod }) {
  const { schemes: SCHEMES, budget, facets } = useCatalogue();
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

  const sankeyData = (() => {
    if (!demoBudgets.length) return null;
    const nodes = [{ name: "Union Budget (4 Schemes)" }];
    const links = [];
    demoBudgets.forEach((d) => {
      const mIdx = nodes.push({ name: d.ministry }) - 1;
      const sIdx = nodes.push({ name: d.short }) - 1;
      const oIdx = nodes.push({ name: d.outcomeLabel || d.short }) - 1;
      links.push({ source: 0, target: mIdx, value: d.be });
      links.push({ source: mIdx, target: sIdx, value: d.be });
      links.push({ source: sIdx, target: oIdx, value: d.be });
    });
    return { nodes, links };
  })();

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
      {sankeyData && (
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
          <div style={{ height: 300, overflowX: "auto" }}>
            <div style={{ minWidth: 540, height: "100%" }}>
              <ResponsiveContainer width="100%" height="100%">
                <Sankey
                  data={sankeyData}
                  node={<SankeyNode />}
                  nodePadding={24}
                  margin={{ top: 10, right: 160, bottom: 10, left: 10 }}
                  link={{ stroke: "#7B9B7D", strokeOpacity: 0.35 }}
                >
                  <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")} Cr`, "BE FY 2025-26"]} />
                </Sankey>
              </ResponsiveContainer>
            </div>
          </div>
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
    </div>
  );
}
