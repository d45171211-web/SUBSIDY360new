import { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { ProvenanceBadge, fmtINR } from "./RealCostCalculator.jsx";

/* Official PM Surya Ghar subsidy slabs (pmsuryaghar.gov.in):
 * ₹30,000/kW up to 2 kW + ₹18,000 for 3rd kW, capped at ₹78,000 for >= 3 kW.
 */
export function calcSuryaGharSubsidy(kw) {
  const k = Math.max(0, Number(kw) || 0);
  if (k <= 0) return 0;
  if (k <= 2) return Math.round(k * 30000);
  if (k <= 3) return Math.round(60000 + (k - 2) * 18000);
  return 78000;
}

const STATE_BENCHMARK_KW_COSTS = [
  { label: "₹48,000/kW", val: 48000 },
  { label: "₹55,000/kW", val: 55000 },
  { label: "₹62,000/kW", val: 62000 },
];

export function SolarPaybackCalculator() {
  const [kw, setKw] = useState(3);
  const [monthlyBill, setMonthlyBill] = useState(2500);
  const [costPerKw, setCostPerKw] = useState(55000);

  const safeKw = Math.max(0.5, Number(kw) || 0);
  const safeBill = Math.max(0, Number(monthlyBill) || 0);
  const safeCostPerKw = Math.max(0, Number(costPerKw) || 0);

  const systemCost = safeKw * safeCostPerKw;
  const subsidy = calcSuryaGharSubsidy(safeKw);
  const netCost = Math.max(0, systemCost - subsidy);

  // Average residential solar generation ~120 units/kW/month; benchmark tariff ₹7/unit, capped by user's bill.
  const estGenValueMonthly = Math.round(safeKw * 120 * 7);
  const monthlySavings = Math.min(safeBill, estGenValueMonthly);
  const yearlySavings = monthlySavings * 12;
  const paybackYears = yearlySavings > 0 ? netCost / yearlySavings : null;
  const savings25Yr = yearlySavings * 25 - netCost;

  const chartData = useMemo(() => {
    const rows = [];
    for (let yr = 0; yr <= 25; yr++) {
      rows.push({
        year: yr,
        netPosition: Math.round(yr * yearlySavings - netCost),
        cumSavings: Math.round(yr * yearlySavings),
      });
    }
    return rows;
  }, [yearlySavings, netCost]);

  return (
    <div
      className="panel fadein"
      style={{
        padding: "24px",
        marginTop: "16px",
        background: "var(--panel)",
        border: "1.5px solid #1B7F3B",
        borderRadius: "8px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span className="eyebrow gold" style={{ fontSize: 11 }}>PM Surya Ghar · Solar Payback Economics</span>
            <span className="badge b-official" style={{ fontSize: 9.5 }}>25-Year Break-Even Model</span>
          </div>
          <h3 className="sec" style={{ fontSize: 20, marginBottom: 4 }}>
            When does rooftop solar pay for itself?
          </h3>
          <p style={{ fontSize: 13, color: "var(--muted)", maxWidth: 660 }}>
            Applies official PM Surya Ghar CFA slabs against your state installation cost and monthly electricity bill.
          </p>
        </div>
        <a
          href="https://pmsuryaghar.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn sec"
          style={{ fontSize: 12, minHeight: 44, textDecoration: "none" }}
        >
          Official Slabs (pmsuryaghar.gov.in) ↗
        </a>
      </div>

      {/* Inputs Grid (reusing RealCostCalculator visual pattern) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
          gap: 16,
          padding: 16,
          background: "var(--panel2)",
          borderRadius: 6,
          border: "1px solid var(--line2)",
          marginBottom: 18,
        }}
      >
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <label className="tt" htmlFor="solar-kw-input">SYSTEM SIZE (kW)</label>
            <ProvenanceBadge type="userInput" />
          </div>
          <input
            id="solar-kw-input"
            type="number"
            className="txt"
            min="1"
            max="10"
            step="0.5"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            style={{ fontFamily: "var(--mono)", fontWeight: 600 }}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
            {[1, 2, 3, 5].map(v => (
              <button key={v} type="button" className={`chip ${Number(kw) === v ? "on" : ""}`} onClick={() => setKw(v)} style={{ padding: "4px 10px" }}>
                {v} kW
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <label className="tt" htmlFor="solar-bill-input">MONTHLY ELECTRICITY BILL (₹)</label>
            <ProvenanceBadge type="userInput" />
          </div>
          <input
            id="solar-bill-input"
            type="number"
            className="txt"
            min="0"
            step="100"
            value={monthlyBill}
            onChange={(e) => setMonthlyBill(e.target.value)}
            style={{ fontFamily: "var(--mono)", fontWeight: 600 }}
          />
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
            Estimated generation cover (~120 units/kW @ ₹7/unit): <b>{fmtINR(estGenValueMonthly)}/mo</b>
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <label className="tt" htmlFor="solar-cost-kw-input">STATE COST PER kW (₹)</label>
            <ProvenanceBadge type="userInput" />
          </div>
          <input
            id="solar-cost-kw-input"
            type="number"
            className="txt"
            min="0"
            step="1000"
            value={costPerKw}
            onChange={(e) => setCostPerKw(e.target.value)}
            style={{ fontFamily: "var(--mono)", fontWeight: 600 }}
          />
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 8 }}>
            {STATE_BENCHMARK_KW_COSTS.map(b => (
              <button key={b.val} type="button" className={`chip ${Number(costPerKw) === b.val ? "on" : ""}`} onClick={() => setCostPerKw(b.val)} style={{ padding: "4px 8px", fontSize: 11 }}>
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 155px), 1fr))", gap: 10, marginBottom: 18 }}>
        <div className="panel" style={{ padding: 12 }}>
          <div className="tt" style={{ marginBottom: 4 }}>SYSTEM − SUBSIDY = NET</div>
          <div className="mono" style={{ fontSize: 17, fontWeight: 700, color: "var(--paper)" }}>{fmtINR(netCost)}</div>
          <div style={{ fontSize: 11, color: "#1B7F3B", marginTop: 2 }}>
            {fmtINR(systemCost)} − {fmtINR(subsidy)} CFA <ProvenanceBadge type="official" />
          </div>
        </div>

        <div className="panel" style={{ padding: 12 }}>
          <div className="tt" style={{ marginBottom: 4 }}>YEARLY BILL SAVING</div>
          <div className="mono" style={{ fontSize: 17, fontWeight: 700, color: "var(--paper)" }}>{fmtINR(yearlySavings)}/yr</div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{fmtINR(monthlySavings)}/mo avoided</div>
        </div>

        <div className="panel" style={{ padding: 12, borderColor: "#1B7F3B" }}>
          <div className="tt" style={{ marginBottom: 4 }}>PAYBACK PERIOD</div>
          <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: "#1B7F3B" }}>
            {paybackYears != null ? `${paybackYears.toFixed(1)} yrs` : "N/A"}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
            Break-even where curve crosses ₹0
          </div>
        </div>

        <div className="panel" style={{ padding: 12 }}>
          <div className="tt" style={{ marginBottom: 4 }}>25-YEAR NET GAIN</div>
          <div className="mono" style={{ fontSize: 17, fontWeight: 700, color: savings25Yr >= 0 ? "#1B7F3B" : "var(--red)" }}>
            {fmtINR(savings25Yr)}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
            Cumulative savings after net cost <ProvenanceBadge type="calculated" />
          </div>
        </div>
      </div>

      {/* Break-even Line Chart */}
      <div>
        <div className="tt" style={{ marginBottom: 8 }}>CUMULATIVE NET SAVINGS VS NET INSTALLATION COST (YEARS 0–25)</div>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 16, left: 6, bottom: 4 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
              <XAxis dataKey="year" tickFormatter={(v) => `Y${v}`} tick={{ fill: "var(--muted)", fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fill: "var(--muted2)", fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "var(--panel)", border: "1px solid var(--line2)", borderRadius: 6, fontSize: 12 }}
                formatter={(v) => [fmtINR(v), "Net Position"]}
                labelFormatter={(yr) => `Year ${yr}`}
              />
              <ReferenceLine y={0} stroke="#1B7F3B" strokeDasharray="4 4" label={{ value: "Break-even (₹0)", fill: "#1B7F3B", fontSize: 11, position: "insideTopLeft" }} />
              <Line type="monotone" dataKey="netPosition" name="Net Position" stroke="#1B7F3B" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
