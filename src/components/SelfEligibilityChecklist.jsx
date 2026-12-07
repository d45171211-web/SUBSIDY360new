import { useState, useEffect, useMemo } from "react";
import { useCatalogue } from "../context/CatalogueContext.jsx";
import { RichText, cleanSchemeText } from "./RichText.jsx";

/**
 * Interactive Self-Verification Checklist Component
 * Allows users to self-certify specific conditions and spot potential blockers
 * alongside relevant sector-matched alternative schemes.
 */
export function SelfEligibilityChecklist({ scheme, match, profile, onOpenIntel, onSelectScheme }) {
  const { schemes: SCHEMES } = useCatalogue();

  // Extract specific restrictions from scheme
  const rawRestrictions = scheme.restrictions && scheme.restrictions.length
    ? scheme.restrictions
    : [
      `Applicant is a resident/operating in ${scheme.states === "all" ? "India" : (Array.isArray(scheme.states) ? scheme.states.join(", ") : "the eligible state/UT")}`,
      "Applicant meets general age criteria (typically 18+ years) and basic registration requirements",
      "No previous disqualification, wilful default, or barred status on government assistance",
    ];

  // Track checked state of each condition (default false so user self-verifies without fake eligibility)
  const [checkedState, setCheckedState] = useState(() => rawRestrictions.map(() => false));
  const [explicitlyUnchecked, setExplicitlyUnchecked] = useState(() => new Set());
  const [hasInteracted, setHasInteracted] = useState(false);

  // Reset when scheme changes
  useEffect(() => {
    setCheckedState(rawRestrictions.map(() => false));
    setExplicitlyUnchecked(new Set());
    setHasInteracted(false);
  }, [scheme.id]);

  const toggleCheck = (index) => {
    setHasInteracted(true);
    setCheckedState(prev => {
      const next = [...prev];
      const wasChecked = next[index];
      next[index] = !wasChecked;
      setExplicitlyUnchecked(u => {
        const copy = new Set(u);
        if (wasChecked) copy.add(index);
        else copy.delete(index);
        return copy;
      });
      return next;
    });
  };

  const selectAll = () => {
    setHasInteracted(true);
    setCheckedState(rawRestrictions.map(() => true));
    setExplicitlyUnchecked(new Set());
  };
  const clearAll = () => {
    setHasInteracted(false);
    setCheckedState(rawRestrictions.map(() => false));
    setExplicitlyUnchecked(new Set());
  };

  const allMet = checkedState.every(Boolean);
  const unmetIndices = checkedState
    .map((val, idx) => (!val ? idx : null))
    .filter(val => val !== null);

  // Find similar alternative schemes sharing at least one support sector & compatible location
  const alternatives = useMemo(() => {
    const schemeSectors = new Set(scheme.sectors || []);
    if (schemeSectors.size === 0) return [];
    const targetStates = profile?.state
      ? [profile.state]
      : (Array.isArray(scheme.states) ? scheme.states : null);

    return SCHEMES
      .map(alt => {
        if (alt.id === scheme.id) return null;
        const overlap = (alt.sectors || []).filter(sec => schemeSectors.has(sec)).length;
        if (overlap === 0) return null;
        const locOk = alt.states === "all" || (targetStates && Array.isArray(alt.states) && alt.states.some(st => targetStates.includes(st)));
        if (!locOk) return null;
        return { alt, rank: overlap * 100 + (alt.popularity || 0) };
      })
      .filter(Boolean)
      .sort((a, b) => b.rank - a.rank)
      .slice(0, 3)
      .map(x => x.alt);
  }, [SCHEMES, scheme.id, scheme.sectors, scheme.states, profile?.state]);

  return (
    <div className="panel" style={{ padding: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
        <div>
          <div className="tt" style={{ fontSize: 11, letterSpacing: ".05em" }}>
            ELIGIBILITY CHECKLIST · {scheme.short}
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "var(--paper)", marginTop: 2 }}>
            Interactive Self-Verification
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            className="chip"
            style={{ fontSize: 11, padding: "3px 8px" }}
            onClick={selectAll}
          >
            ✓ Select All
          </button>
          <button
            type="button"
            className="chip"
            style={{ fontSize: 11, padding: "3px 8px" }}
            onClick={clearAll}
          >
            Reset
          </button>
          <span
            className={`badge ${allMet ? "b-official" : hasInteracted ? "b-nr" : ""}`}
            style={{ fontSize: 11, padding: "4px 9px" }}
          >
            {allMet
              ? "✓ All Requirements Met"
              : hasInteracted
                ? `⚠️ ${unmetIndices.length} Remaining`
                : "Self-check pending"}
          </span>
        </div>
      </div>

      <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14, lineHeight: 1.5 }}>
        {profile
          ? "Tick each requirement below that applies to your profile. Unchecked items highlight potential blockers and relevant alternatives."
          : "No profile loaded yet. Tick any requirements you personally satisfy (or complete My Eligibility for a scored check) — final eligibility is decided only by the official portal."}
      </p>

      {/* Checklist items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 16 }}>
        {rawRestrictions.map((item, idx) => {
          const isChecked = checkedState[idx];
          const isWarn = hasInteracted && !isChecked;
          return (
            <div
              key={idx}
              data-tour={idx === 0 ? "checklist-first" : undefined}
              onClick={() => toggleCheck(idx)}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "10px 14px",
                borderRadius: 6,
                background: isWarn ? "rgba(201, 141, 60, 0.08)" : "var(--bg)",
                border: `1.5px solid ${isChecked ? "var(--em)" : isWarn ? "var(--amber)" : "var(--line)"}`,
                cursor: "pointer",
                transition: "all .15s ease",
              }}
              role="checkbox"
              aria-checked={isChecked}
              tabIndex={0}
              onKeyDown={e => (e.key === " " || e.key === "Enter") && toggleCheck(idx)}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 4,
                  border: `2px solid ${isChecked ? "var(--em)" : isWarn ? "var(--amber)" : "var(--line2)"}`,
                  background: isChecked ? "var(--em)" : "transparent",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: "bold",
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {isChecked ? "✓" : ""}
              </div>
              <div style={{ flex: 1, fontSize: 13.5, lineHeight: 1.5, color: isChecked ? "var(--txt)" : "var(--paper)" }}>
                <span><RichText text={item} /></span>
                {isWarn && (
                  <div style={{ fontSize: 11.5, color: "var(--amber)", marginTop: 4, fontWeight: 600 }}>
                    {explicitlyUnchecked.has(idx)
                      ? "✕ Unchecked — not meeting this condition may block approval."
                      : "Pending — confirm whether you meet this condition."}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dynamic verdict status banner */}
      {!hasInteracted ? (
        <div style={{ fontSize: 12.5, color: "var(--muted)", padding: "10px 14px", background: "var(--bg2)", borderRadius: 6, border: "1px solid var(--line)" }}>
          Tap any condition above to self-verify, or click <b>Select All</b> if all criteria apply to you.
        </div>
      ) : allMet ? (
        <div
          style={{
            padding: "14px 18px",
            background: "rgba(123, 155, 125, 0.14)",
            border: "1.5px solid var(--em)",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: 14.5, color: "var(--paper)", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: "var(--em)", fontSize: 16 }}>✓</span> Self-Check Complete — Criteria Checked
            </div>
            <div style={{ fontSize: 12.5, color: "var(--txt)", marginTop: 3 }}>
              You checked all listed criteria for <b>{scheme.short}</b>. Confirm official documentation and cut-offs on the government portal before applying.
            </div>
          </div>
          {onOpenIntel && (
            <button
              type="button"
              className="btn pri"
              onClick={onOpenIntel}
              style={{ fontSize: 12.5, padding: "8px 14px" }}
            >
              Review Application Steps →
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            padding: "16px 18px",
            background: "rgba(201, 141, 60, 0.1)",
            border: "1.5px solid var(--amber)",
            borderRadius: 6,
          }}
        >
          <div style={{ fontWeight: 600, fontSize: 14.5, color: "var(--paper)", display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: "var(--amber)", fontSize: 16 }}>⚠️</span> Issue Identified ({unmetIndices.length} Unmet Condition{unmetIndices.length > 1 ? "s" : ""})
          </div>
          <div style={{ fontSize: 13, color: "var(--txt)", marginTop: 6, lineHeight: 1.5 }}>
            Because you do not satisfy the following item{unmetIndices.length > 1 ? "s" : ""}, this scheme may not grant approval:
            <ul style={{ paddingLeft: 20, marginTop: 6, marginBottom: 12 }}>
              {unmetIndices.map(idx => (
                <li key={idx} style={{ color: "var(--amber)", fontWeight: 500, fontSize: 12.5, marginBottom: 4 }}>
                  <RichText text={rawRestrictions[idx]} />
                </li>
              ))}
            </ul>
          </div>

          {/* Similar alternatives */}
          {alternatives.length > 0 && (
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, marginTop: 10 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--paper)", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <span>💡</span> Similar Alternatives With Easier / Different Criteria:
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 8 }}>
                {alternatives.map(alt => (
                  <div
                    key={alt.id}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (onSelectScheme) onSelectScheme(alt.id);
                        else if (onOpenIntel) onOpenIntel(alt.id);
                      }
                    }}
                    onClick={() => {
                      if (onSelectScheme) onSelectScheme(alt.id);
                      else if (onOpenIntel) onOpenIntel(alt.id);
                    }}
                    style={{
                      background: "var(--bg)",
                      border: "1px solid var(--line)",
                      borderRadius: 6,
                      padding: "8px 12px",
                      cursor: "pointer",
                      transition: "border-color .15s ease",
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "var(--sage)"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = "var(--line)"}
                  >
                    <div style={{ fontWeight: 600, fontSize: 12.5, color: "var(--paper)" }}>{alt.short}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
                      {(() => {
                        const clean = cleanSchemeText(alt.benefit || "").replace(/\|/g, " · ").trim();
                        if (!clean) return "Alternative support in this domain";
                        return clean.length > 110 ? `${clean.slice(0, 108)}…` : clean;
                      })()}
                    </div>
                    <div style={{ fontSize: 10.5, color: "var(--cy)", marginTop: 4, fontWeight: 500 }}>
                      View this scheme →
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
