import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useCatalogue } from "../context/CatalogueContext.jsx";
import { SECTORS } from "../data/constants.js";
import { CatalogueStatus } from "../components/CatalogueStatus.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { SchemeCard } from "../components/SchemeCard.jsx";

export function Overview({ go, setQuery, compare = [], toggleCompare }) {
  const { schemes: SCHEMES, stats, facets } = useCatalogue();
  const [q, setQ] = useState("");
  const [searchErr, setSearchErr] = useState("");
  const submit = () => {
    if (!q.trim()) {
      setSearchErr("Please enter a scheme name, keyword, or sector to search.");
      return;
    }
    setSearchErr("");
    setQuery(q.trim());
    go("discover");
  };
  const central = stats.central;
  const alloc = stats.allocationCr;
  const featuredIds = [
    ["pmsgmb", "tour-pm-surya-ghar"],
    ["pm-kisan", "tour-pm-kisan"],
    ["ab-pmjay", "tour-ayushman-bharat"],
    ["pmegp", "tour-pmegp"],
    ["pmay-g", "tour-pmay-g"],
  ];
  const featured = featuredIds
    .map(([sid, tourId]) => {
      const item = SCHEMES.find(s => s.id === sid);
      return item ? { item, tourId } : null;
    })
    .filter(Boolean);
  const cards = featured.length
    ? featured
    : [...SCHEMES].sort((a, b) => b.popularity - a.popularity).slice(0, 4).map(item => ({ item, tourId: undefined }));
  return (
    <div className="fadein">
      <section style={{ padding: "58px 0 40px" }}>
        <div className="eyebrow" style={{ marginBottom: 16 }}>India · Government Scheme Intelligence</div>
        <h1 className="hero">SUBSIDY<span style={{ color: "var(--cy)" }}>360</span></h1>
        <div className="mono" style={{ color: "var(--gold)", letterSpacing: ".18em", fontSize: 13, margin: "14px 0 16px", textTransform: "uppercase" }}>
          Discover · Qualify · Compare · Understand
        </div>
        <p className="sub" style={{ fontSize: 16 }}>
          An evidence-first interface for navigating India's government schemes, eligibility and public funding.
        </p>
        <div style={{ maxWidth: 720, marginTop: 28 }}>
          <div className="searchbar">
            <span className="mono" style={{ color: "var(--cy)", fontSize: 14 }}>⌕</span>
            <input
              id="tour-hero-search"
              placeholder="Search schemes, departments, sectors or benefits…"
              value={q} onChange={e => { setQ(e.target.value); if (searchErr) setSearchErr(""); }}
              onKeyDown={e => e.key === "Enter" && submit()}
              aria-label="Search schemes"
            />
            <button id="tour-hero-search-btn" className="btn pri" onClick={submit}>Search</button>
          </div>
          {searchErr && <div className="s360-inline-err" role="alert">{searchErr}</div>}
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 12 }}>
            {["Solar subsidy for my house", "MSME machinery subsidy in Gujarat", "Farmer schemes", "Startup funding", "Food processing subsidy"].map(x => (
              <button key={x} className="chip" onClick={() => { setQuery(x); go("discover"); }}>{x}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 30, flexWrap: "wrap" }}>
          <button className="btn pri" onClick={() => go("eligibility")}>Find schemes for me →</button>
          <button className="btn sec" onClick={() => go("money")}>View public money</button>
        </div>
      </section>

      <section style={{ marginBottom: 44 }}>
        <div id="tour-overview-stats" className="grid-stats">
          <StatCard label="SCHEMES INDEXED" value={stats.total} sub="live catalogue" />
          <StatCard id="tour-central-schemes" label="CENTRAL SCHEMES" value={central} sub="ministry-run" />
          <StatCard id="tour-state-schemes" label="STATE SCHEMES" value={stats.state} sub="state portal packs" />
          <StatCard label="REPORTED ALLOCATION" value={alloc / 1000} decimals={1} prefix="₹" suffix="k Cr" sub="sum of listed BE, FY 2025-26" />
          <StatCard label="CATALOGUE SOURCES" value={stats.withSource} sub="myScheme & portal indexed" />
        </div>
        <CatalogueStatus />
      </section>

      <section style={{ marginBottom: 50 }}>
        <div className="two-col">
          <div className="panel" style={{ padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <h2 className="sec">Discovery signals</h2>
            </div>
            <p style={{ color: "var(--muted)", fontSize: 13.5, margin: "8px 0 16px" }}>
              Most-indexed support sectors across the national catalogue.
            </p>
            <div style={{ height: 240 }}>
              <ResponsiveContainer>
                <BarChart
                  data={(facets.sectors || []).slice(0, 6).map(f => {
                    const meta = SECTORS.find(x => x.id === f.value);
                    const label = meta ? meta.label.replace(/\s*\/\s*/g, " & ") : f.value;
                    return { n: label.length > 22 ? `${label.slice(0, 20)}…` : label, v: f.n };
                  })}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
                >
                  <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "var(--muted2)", fontSize: 10.5 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="n" width={145} tick={{ fill: "var(--muted)", fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={{ stroke: "var(--line)" }} tickLine={false} />
                  <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 4, fontSize: 12 }} labelStyle={{ color: "var(--paper)" }} formatter={v => [`${Number(v).toLocaleString("en-IN")} schemes`, "Indexed"]} cursor={{ fill: "rgba(123,155,125,.1)" }} />
                  <Bar dataKey="v" name="Schemes" fill="var(--sage)" radius={[0, 3, 3, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="panel lt" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
            <span className="eyebrow" style={{ color: "#FFFFFF" }}>Guided path</span>
            <h2 className="sec" style={{ color: "#FFFFFF" }}>Not sure where to start?</h2>
            <p style={{ color: "#FFFFFF", fontSize: 13.5 }}>
              Answer a short profile — state, applicant type, sector, income band and project size — and Subsidy360 ranks every indexed scheme against your answers with a transparent breakdown.
            </p>
            {["Location & applicant screening", "Investment-range fit", "Loan requirement check", "Reason-coded match analysis"].map((x, i) => (
              <div key={x} style={{ display: "flex", gap: 10, fontSize: 13.5, color: "#FFFFFF" }}>
                <span className="mono" style={{ color: "#FFFFFF", fontWeight: 600 }}>{String(i + 1).padStart(2, "0")}</span>{x}
              </div>
            ))}
            <button className="btn pri" style={{ marginTop: "auto", alignSelf: "flex-start", background: "#14281E", color: "#FFFFFF", border: "1px solid rgba(255, 255, 255, 0.35)" }} onClick={() => go("eligibility")}>Start eligibility check →</button>
          </div>
        </div>
      </section>

      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
          <h2 className="sec">High-interest schemes</h2>
          <button className="btn ghost" onClick={() => go("discover")}>Open full explorer →</button>
        </div>
        <div className="grid-cards">
          {cards.map(({ item, tourId }) => (
            <SchemeCard
              key={item.id}
              id={tourId}
              s={item}
              onOpen={(id) => go("intel", id)}
              onCompare={(id) => toggleCompare ? toggleCompare(id) : go("compare")}
              inCompare={compare.includes(item.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
