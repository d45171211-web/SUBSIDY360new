import { useState, useMemo, useEffect, useRef } from "react";
import {
  APPLICANTS,
  SECTORS,
  SUPPORT_CATEGORY_GROUPS,
  INCOME_BANDS,
  TURNOVER_BANDS,
  INVEST_BANDS,
  ACTIVITY_STAGES,
  LOAN_OPTIONS,
  AREA_TYPES,
  CONDITIONAL_OPTIONS,
  DEMOGRAPHICS_OPTIONS,
} from "../data/constants.js";
import { useCatalogue } from "../context/CatalogueContext.jsx";
import { matchScheme } from "../engine/matching.js";
import { fmtL, appLabel } from "../engine/format.js";
import { Check } from "../components/Check.jsx";
import { SearchableDropdown } from "../components/SearchableDropdown.jsx";
import { SelfEligibilityChecklist } from "../components/SelfEligibilityChecklist.jsx";
import { RealCostCalculator } from "../components/RealCostCalculator.jsx";
import { StructuredLines, RichText } from "../components/RichText.jsx";
import { ALL_INDIAN_STATES, getDistrictsForState, getAllDistrictsFlattened } from "../data/indiaLocations.js";

const POPULAR_STATES = [
  "Gujarat", "Maharashtra", "Uttar Pradesh", "Karnataka", "Tamil Nadu",
  "Rajasthan", "Delhi", "Madhya Pradesh", "Bihar", "West Bengal", "Telangana"
];

const EMPTY_PROFILE = {
  state: "",
  district: "",
  areaType: "any",
  applicants: [],
  applicant: "",
  applicantOther: "",
  sectors: [],
  sector: "",
  income: "",
  turnover: "",
  invest: null,
  stage: "",
  loan: null,
  specifics: {},
  demographics: {
    socialCategory: "",
    gender: "",
    ageGroup: "",
    isDisability: "",
  },
};

export function Eligibility({ go, profile, setProfile, tourCommand, onStateSync }) {
  const { schemes: SCHEMES, states: refStates, facets } = useCatalogue();
  const catalogueStates = refStates.length ? refStates : facets.states.map(s => s.value);

  const ALL_STATES = useMemo(() => {
    const set = new Set();
    for (const s of ALL_INDIAN_STATES) set.add(s);
    for (const s of catalogueStates) {
      if (s && s !== "None" && s !== "all" && s !== "All India") {
        set.add(s);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [catalogueStates]);

  // Initial State: preserving all fields
  const [p, setP] = useState(() => {
    if (tourCommand?.draft) return tourCommand.draft;
    if (profile) return profile;
    return { ...EMPTY_PROFILE, specifics: {}, demographics: { ...EMPTY_PROFILE.demographics } };
  });

  const [step, setStep] = useState(() => tourCommand?.step ?? (profile ? 99 : 0));
  const lastCmdSeqRef = useRef(tourCommand?.seq || 0);
  const [selectedSchemeId, setSelectedSchemeId] = useState("");
  const [resultFilterTab, setResultFilterTab] = useState("likely"); // 'likely' | 'possible' | 'unlikely' | 'all'
  const [resultSearchQuery, setResultSearchQuery] = useState("");
  const [activeCategoryGroup, setActiveCategoryGroup] = useState("all");
  const [categorySearchQuery, setCategorySearchQuery] = useState("");

  useEffect(() => {
    onStateSync?.({ step, p });
  }, [step, p, onStateSync]);

  useEffect(() => {
    if (!tourCommand || !tourCommand.seq || tourCommand.seq === lastCmdSeqRef.current) return;
    lastCmdSeqRef.current = tourCommand.seq;
    if (tourCommand.draft === null) {
      setP({ ...EMPTY_PROFILE, specifics: {}, demographics: { ...EMPTY_PROFILE.demographics } });
    } else if (tourCommand.draft !== undefined) {
      setP(tourCommand.draft);
    } else if (tourCommand.draftPatch) {
      setP(prev => ({
        ...prev,
        ...tourCommand.draftPatch,
      }));
    }
    if (tourCommand.step !== undefined) {
      setStep(tourCommand.step);
    }
  }, [tourCommand]);

  const currentDistricts = useMemo(() => {
    return p.state ? getDistrictsForState(p.state) : [];
  }, [p.state]);

  const allIndiaDistricts = useMemo(() => {
    return getAllDistrictsFlattened().map(d => ({
      label: d.district,
      value: d.district,
      sub: d.state,
    }));
  }, []);

  // Determine if conditional questions (Step 9) are relevant
  const hasAgri = useMemo(() => {
    const apps = p.applicants || (p.applicant ? [p.applicant] : []);
    const secs = p.sectors || (p.sector ? [p.sector] : []);
    return apps.some(a => ["farmer", "fpo", "dairy", "fisher"].includes(a)) ||
      secs.some(s => ["agriculture-farmers", "farm-machinery", "water-irrigation", "animal-husbandry-dairy", "fisheries", "horticulture-allied-agriculture"].includes(s));
  }, [p.applicants, p.applicant, p.sectors, p.sector]);

  const hasBusiness = useMemo(() => {
    const apps = p.applicants || (p.applicant ? [p.applicant] : []);
    const secs = p.sectors || (p.sector ? [p.sector] : []);
    return apps.some(a => ["msme", "entrepreneur", "women", "cooperative", "artisan"].includes(a)) ||
      secs.some(s => ["msme-business", "startup-entrepreneurship", "small-business-self-employment", "manufacturing-industry", "export-trade-support"].includes(s));
  }, [p.applicants, p.applicant, p.sectors, p.sector]);

  const hasStudent = useMemo(() => {
    const apps = p.applicants || (p.applicant ? [p.applicant] : []);
    const secs = p.sectors || (p.sector ? [p.sector] : []);
    return apps.includes("student") || secs.includes("education-scholarships");
  }, [p.applicants, p.applicant, p.sectors, p.sector]);

  const hasHousehold = useMemo(() => {
    const apps = p.applicants || (p.applicant ? [p.applicant] : []);
    const secs = p.sectors || (p.sector ? [p.sector] : []);
    return apps.some(a => ["household", "senior", "worker"].includes(a)) ||
      secs.some(s => ["housing", "health-medical", "child-family-welfare", "senior-citizen-support", "food-consumer-support"].includes(s));
  }, [p.applicants, p.applicant, p.sectors, p.sector]);

  const hasWomen = useMemo(() => {
    const apps = p.applicants || (p.applicant ? [p.applicant] : []);
    const secs = p.sectors || (p.sector ? [p.sector] : []);
    return apps.includes("women") || secs.includes("women-girl-child");
  }, [p.applicants, p.applicant, p.sectors, p.sector]);

  const hasPwD = useMemo(() => {
    const apps = p.applicants || (p.applicant ? [p.applicant] : []);
    const secs = p.sectors || (p.sector ? [p.sector] : []);
    return apps.includes("pwd") || secs.includes("disability-support");
  }, [p.applicants, p.applicant, p.sectors, p.sector]);

  const showSpecificsStep = hasAgri || hasBusiness || hasStudent || hasHousehold || hasWomen || hasPwD;

  // Total steps in the wizard
  // 0: State
  // 1: District & Rural/Urban
  // 2: Beneficiary Profile
  // 3: Support Category
  // 4: Annual Income & Turnover
  // 5: Project / Investment Cost
  // 6: Activity Stage
  // 7: Bank Loan
  // 8: Category Specifics (Adaptive)
  // 9: Special Quotas & Demographics (Optional)
  const TOTAL_STEPS = 10;

  // Filtered categories in Step 4
  const filteredCategories = useMemo(() => {
    let list = SECTORS;
    if (activeCategoryGroup !== "all") {
      list = list.filter(c => c.group === activeCategoryGroup);
    }
    if (categorySearchQuery.trim()) {
      const q = categorySearchQuery.toLowerCase();
      list = list.filter(c => c.label.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.num.includes(q));
    }
    return list;
  }, [activeCategoryGroup, categorySearchQuery]);

  // Compute Scheme Matches (break score ties by verified/flagship popularity)
  const ranked = useMemo(() => {
    return SCHEMES.map(s => {
      const m = matchScheme(s, p);
      return { s, m };
    }).sort((a, b) => (b.m.score - a.m.score) || ((b.s.popularity || 0) - (a.s.popularity || 0)));
  }, [SCHEMES, p]);

  const matchCounts = useMemo(() => {
    let likely = 0, possible = 0, unlikely = 0;
    for (const item of ranked) {
      if (item.m.matchCategory === "likely") likely++;
      else if (item.m.matchCategory === "possible") possible++;
      else unlikely++;
    }
    return { likely, possible, unlikely, total: ranked.length };
  }, [ranked]);

  // Filtered list of matched schemes based on active tab and search query
  const displayedMatches = useMemo(() => {
    let list = ranked;
    if (resultFilterTab !== "all") {
      list = list.filter(item => item.m.matchCategory === resultFilterTab);
    }
    if (resultSearchQuery.trim()) {
      const q = resultSearchQuery.toLowerCase();
      list = list.filter(item =>
        item.s.short.toLowerCase().includes(q) ||
        item.s.name.toLowerCase().includes(q) ||
        (item.s.dept && item.s.dept.toLowerCase().includes(q)) ||
        (item.s.benefit && item.s.benefit.toLowerCase().includes(q))
      );
    }
    return list;
  }, [ranked, resultFilterTab, resultSearchQuery]);

  // Set default active scheme when entering results view
  useEffect(() => {
    if (step >= TOTAL_STEPS || step === 99) {
      if (!selectedSchemeId && displayedMatches.length > 0) {
        setSelectedSchemeId(displayedMatches[0].s.id);
      }
    }
  }, [step, displayedMatches, selectedSchemeId, TOTAL_STEPS]);

  // Toggle multi-select for applicants
  const toggleApplicant = (id) => {
    setP(prev => {
      const current = prev.applicants || [];
      const exists = current.includes(id);
      const next = exists ? current.filter(x => x !== id) : [...current, id];
      return {
        ...prev,
        applicants: next,
        applicant: next[0] || "",
      };
    });
  };

  // Toggle multi-select for sectors
  const toggleSector = (id) => {
    setP(prev => {
      const current = prev.sectors || [];
      const exists = current.includes(id);
      const next = exists ? current.filter(x => x !== id) : [...current, id];
      return {
        ...prev,
        sectors: next,
        sector: next[0] || "",
      };
    });
  };

  // Handle specific questions update
  const setSpecificField = (key, val) => {
    setP(prev => ({
      ...prev,
      specifics: {
        ...(prev.specifics || {}),
        [key]: val,
      },
    }));
  };

  // Handle demographics update
  const setDemoField = (key, val) => {
    setP(prev => ({
      ...prev,
      demographics: {
        ...(prev.demographics || {}),
        [key]: val,
      },
    }));
  };

  // Reset profile
  const handleResetProfile = () => {
    const empty = { ...EMPTY_PROFILE, specifics: {}, demographics: { ...EMPTY_PROFILE.demographics } };
    setP(empty);
    setProfile(null);
    setSelectedSchemeId("");
    setStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* =========================================================================
   * STEP RENDERS
   * ========================================================================= */

  // STEP 1: State / UT
  const renderStepState = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.5 }}>
        Select your state or union territory. Subsidy360 indexes both Central Government schemes applicable nationwide and state-specific programmes.
      </div>
      <SearchableDropdown
        id="tour-elig-state-dropdown"
        value={p.state}
        options={ALL_STATES}
        placeholder="Select or search State / UT..."
        searchPlaceholder="Type state name (e.g. Gujarat, Maharashtra, Uttar Pradesh)..."
        badgeText={p.state ? `Selected: ${p.state}` : `${ALL_STATES.length} States & UTs`}
        onChange={(selectedState) => {
          const districtsForNewState = getDistrictsForState(selectedState);
          const districtValid = districtsForNewState.includes(p.district);
          setP(prev => ({
            ...prev,
            state: selectedState,
            district: districtValid ? prev.district : "",
          }));
        }}
      />
      <div>
        <div className="tt" style={{ marginBottom: 10 }}>Quick select popular states:</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {POPULAR_STATES.map(s => (
            <button
              key={s}
              id={s === "Gujarat" ? "tour-elig-state-sample" : undefined}
              type="button"
              className={`chip ${p.state === s ? "on" : ""}`}
              onClick={() => {
                const districtsForNewState = getDistrictsForState(s);
                const districtValid = districtsForNewState.includes(p.district);
                setP(prev => ({
                  ...prev,
                  state: s,
                  district: districtValid ? prev.district : "",
                }));
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // STEP 2: District & Area Classification
  const renderStepDistrict = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <label className="tt" style={{ display: "block", marginBottom: 8 }}>
          {p.state ? `1. DISTRICT IN ${p.state.toUpperCase()}:` : "1. DISTRICT SEARCH:"}
        </label>
        {p.state && currentDistricts.length > 0 ? (
          <>
            <SearchableDropdown
              value={p.district}
              options={currentDistricts}
              placeholder={`Select or search district in ${p.state}...`}
              searchPlaceholder={`Type district name in ${p.state}...`}
              badgeText={p.district ? `Selected: ${p.district}` : `${currentDistricts.length} Districts`}
              onChange={(selectedDistrict) => {
                setP(prev => ({ ...prev, district: selectedDistrict }));
              }}
            />
            <div style={{ marginTop: 10 }}>
              <div className="tt" style={{ marginBottom: 6, fontSize: 10.5 }}>Sample districts:</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, maxHeight: 90, overflowY: "auto" }}>
                {currentDistricts.slice(0, 12).map(d => (
                  <button
                    key={d}
                    type="button"
                    className={`chip ${p.district === d ? "on" : ""}`}
                    style={{ fontSize: 11, padding: "4px 9px" }}
                    onClick={() => setP(prev => ({ ...prev, district: d }))}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <SearchableDropdown
            value={p.district}
            options={allIndiaDistricts}
            placeholder="Search across all Indian districts..."
            searchPlaceholder="Type district name (e.g. Pune, Jaipur, Varanasi)..."
            badgeText="All India Search"
            onChange={(selectedDistrict, opt) => {
              setP(prev => ({
                ...prev,
                district: selectedDistrict,
                state: opt?.sub || prev.state,
              }));
            }}
          />
        )}
      </div>

      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>
        <label className="tt" style={{ display: "block", marginBottom: 8 }}>
          2. RURAL / URBAN CLASSIFICATION (OPTIONAL):
        </label>
        <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 12 }}>
          Several schemes (e.g. PMAY-Gramin, MGNREGA, Smart Cities, Urban Livelihoods) provide targeted funding based on location classification.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          {AREA_TYPES.map(area => (
            <div
              key={area.id}
              id={area.id === "rural" ? "tour-elig-area-rural" : undefined}
              onClick={() => setP(prev => ({ ...prev, areaType: area.id }))}
              style={{
                padding: "12px 14px",
                borderRadius: 6,
                border: p.areaType === area.id ? "2px solid var(--em)" : "1px solid var(--line)",
                background: p.areaType === area.id ? "var(--panel2)" : "var(--panel)",
                cursor: "pointer",
                transition: "all .15s ease",
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 13, color: "var(--paper)", marginBottom: 3 }}>
                {area.label}
              </div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{area.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // STEP 3: Beneficiary Profile (16 Profiles + Other)
  const renderStepApplicant = () => {
    const selectedCount = (p.applicants || []).length;
    const isOtherSelected = (p.applicants || []).includes("other");

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            Select one or more profiles that match your identity or organization (multiple selections allowed):
          </div>
          {selectedCount > 0 && (
            <span className="badge b-official" style={{ fontSize: 11 }}>
              ✓ {selectedCount} profile{selectedCount > 1 ? "s" : ""} selected
            </span>
          )}
        </div>

        <div className="profile-grid">
          {APPLICANTS.map(app => {
            const isSelected = (p.applicants || []).includes(app.id);
            return (
              <div
                key={app.id}
                id={app.id === "farmer" ? "tour-elig-profile-farmer" : undefined}
                className={`profile-card ${isSelected ? "selected" : ""}`}
                onClick={() => toggleApplicant(app.id)}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") toggleApplicant(app.id); }}
              >
                {isSelected && <span className="p-check">✓</span>}
                <div className="p-icon">{app.icon}</div>
                <div className="p-label">{app.label}</div>
                <div className="p-desc">{app.desc}</div>
              </div>
            );
          })}
        </div>

        {isOtherSelected && (
          <div className="fadein" style={{ padding: 14, background: "var(--panel2)", borderRadius: 6, border: "1px solid var(--line2)" }}>
            <label className="tt" style={{ display: "block", marginBottom: 6, color: "var(--paper)" }}>
              SPECIFY YOUR PROFILE / ORGANIZATION:
            </label>
            <input
              type="text"
              className="txt"
              placeholder="e.g. Village Water Committee, Solar Prosumer, Primary Weaver, Ex-Serviceman..."
              value={p.applicantOther || ""}
              onChange={(e) => setP(prev => ({ ...prev, applicantOther: e.target.value }))}
            />
          </div>
        )}
      </div>
    );
  };

  // STEP 4: Support Categories (All 34 Categories, Multi-Select, Grouping & Search)
  const renderStepSector = () => {
    const selectedCount = (p.sectors || []).length;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            Choose from <b>34 official assistance domains</b> (multi-select supported):
          </div>
          {selectedCount > 0 && (
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span className="badge b-verified" style={{ fontSize: 11 }}>
                ✓ {selectedCount} categor{selectedCount > 1 ? "ies" : "y"} selected
              </span>
              <button
                type="button"
                className="btn ghost"
                style={{ fontSize: 11, padding: "2px 6px" }}
                onClick={() => setP(prev => ({ ...prev, sectors: [], sector: "" }))}
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Search bar & group filters */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input
            type="text"
            className="txt"
            placeholder="Search categories (e.g. Solar, Dairy, Farm Machinery, Mudra, Scholarship, Housing)..."
            value={categorySearchQuery}
            onChange={(e) => setCategorySearchQuery(e.target.value)}
          />

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {SUPPORT_CATEGORY_GROUPS.map(grp => (
              <button
                key={grp.id}
                type="button"
                className={`chip ${activeCategoryGroup === grp.id ? "on" : ""}`}
                style={{ fontSize: 11.5, padding: "5px 11px" }}
                onClick={() => setActiveCategoryGroup(grp.id)}
              >
                {grp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Selected preview bar if any */}
        {selectedCount > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "10px 12px", background: "var(--panel2)", borderRadius: 6, border: "1px solid var(--line2)" }}>
            <span className="tt" style={{ alignSelf: "center", marginRight: 4 }}>SELECTED:</span>
            {p.sectors.map(secId => {
              const item = SECTORS.find(s => s.id === secId);
              if (!item) return null;
              return (
                <span key={secId} className="badge b-official" style={{ fontSize: 11, padding: "3px 8px" }}>
                  {item.icon} {item.label}
                  <button
                    type="button"
                    onClick={() => toggleSector(secId)}
                    style={{ background: "none", border: "none", marginLeft: 4, cursor: "pointer", color: "var(--em)", fontWeight: 700 }}
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {/* Category Cards Grid */}
        <div className="category-card-grid" style={{ maxHeight: 380, overflowY: "auto", paddingRight: 4 }}>
          {filteredCategories.map(cat => {
            const isSelected = (p.sectors || []).includes(cat.id);
            return (
              <div
                key={cat.id}
                onClick={() => toggleSector(cat.id)}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") toggleSector(cat.id); }}
                style={{
                  padding: "12px 14px",
                  borderRadius: 6,
                  border: isSelected ? "2px solid var(--em)" : "1px solid var(--line)",
                  background: isSelected ? "var(--panel2)" : "var(--panel)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  transition: "all .15s ease",
                  position: "relative",
                  boxShadow: "var(--card-shadow)",
                }}
              >
                {isSelected && (
                  <span style={{ position: "absolute", top: 8, right: 8, background: "var(--em)", color: "#fff", width: 16, height: 16, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700 }}>
                    ✓
                  </span>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{cat.icon}</span>
                  <div style={{ fontWeight: 600, fontSize: 12.5, color: "var(--paper)", lineHeight: 1.25 }}>
                    <span className="mono" style={{ fontSize: 11, color: "var(--muted)", marginRight: 4 }}>{cat.num}.</span>
                    {cat.label}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.4, marginTop: 4 }}>
                  {cat.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // STEP 5: Annual Income & Business Turnover
  const renderStepIncome = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ padding: "10px 14px", background: "var(--panel2)", borderRadius: 6, border: "1px solid var(--line2)", fontSize: 12.5, color: "var(--txt)" }}>
        ℹ️ <b>Household Income vs. Business Turnover:</b> Welfare, housing and DBT schemes evaluate household annual income. Commercial and MSME schemes evaluate business annual turnover. Income is only used as an eligibility filter when a scheme has an explicit ceiling.
      </div>

      {/* Household Income Section */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <label className="tt" style={{ fontWeight: 700, color: "var(--paper)" }}>
            1. HOUSEHOLD ANNUAL INCOME (ALL EARNING MEMBERS):
          </label>
          <span style={{ fontSize: 11, color: "var(--muted)" }}>Determines welfare & BPL eligibility</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
          {INCOME_BANDS.map(b => (
            <div
              key={b.id}
              onClick={() => setP(prev => ({ ...prev, income: b.id }))}
              style={{
                padding: "12px 14px",
                borderRadius: 6,
                border: p.income === b.id ? "2px solid var(--em)" : "1px solid var(--line)",
                background: p.income === b.id ? "var(--panel2)" : "var(--panel)",
                cursor: "pointer",
                transition: "all .15s ease",
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 13, color: "var(--paper)", marginBottom: 3 }}>
                {b.label}
              </div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{b.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Business Turnover Section */}
      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <label className="tt" style={{ fontWeight: 700, color: "var(--paper)" }}>
            2. BUSINESS ANNUAL TURNOVER (IF APPLICABLE):
          </label>
          <span style={{ fontSize: 11, color: "var(--muted)" }}>Determines statutory MSME classification</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
          {TURNOVER_BANDS.map(t => (
            <div
              key={t.id}
              onClick={() => setP(prev => ({ ...prev, turnover: t.id }))}
              style={{
                padding: "12px 14px",
                borderRadius: 6,
                border: p.turnover === t.id ? "2px solid var(--em)" : "1px solid var(--line)",
                background: p.turnover === t.id ? "var(--panel2)" : "var(--panel)",
                cursor: "pointer",
                transition: "all .15s ease",
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 13, color: "var(--paper)", marginBottom: 3 }}>
                {t.label}
              </div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{t.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // STEP 6: Planned Project / Investment Cost
  const renderStepInvest = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ padding: "12px 14px", background: "var(--panel2)", borderRadius: 6, border: "1px solid var(--line2)", fontSize: 12.5, lineHeight: 1.5 }}>
        💡 <b>Project Cost vs. Eligible Cost vs. Scheme Ceiling:</b>
        <div style={{ marginTop: 4, color: "var(--muted)" }}>
          Total project cost includes land, building and operational expenses. However, government schemes typically compute subsidy only on <b>Eligible Project Cost</b> (machinery, technical equipment and civil works) up to a statutory ceiling (e.g. ₹50 lakh under PMEGP manufacturing).
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {INVEST_BANDS.map(b => (
          <div
            key={b.id}
            onClick={() => setP(prev => ({ ...prev, invest: b.id }))}
            style={{
              padding: "14px 18px",
              borderRadius: 6,
              border: p.invest === b.id ? "2px solid var(--em)" : "1px solid var(--line)",
              background: p.invest === b.id ? "var(--panel2)" : "var(--panel)",
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transition: "all .15s ease",
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--paper)", marginBottom: 2 }}>
                {b.label}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{b.sub}</div>
            </div>
            {p.invest === b.id && <span style={{ color: "var(--em)", fontWeight: 700, fontSize: 16 }}>✓</span>}
          </div>
        ))}
      </div>
    </div>
  );

  // STEP 7: Activity Stage
  const renderStepStage = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 13, color: "var(--muted)" }}>
        Different schemes have distinct windows: some support first-time greenfield units, while others support technology upgradation, replacement or diversification.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
        {ACTIVITY_STAGES.map(st => (
          <div
            key={st.id}
            onClick={() => setP(prev => ({ ...prev, stage: st.id }))}
            style={{
              padding: "14px 16px",
              borderRadius: 6,
              border: p.stage === st.id ? "2px solid var(--em)" : "1px solid var(--line)",
              background: p.stage === st.id ? "var(--panel2)" : "var(--panel)",
              cursor: "pointer",
              transition: "all .15s ease",
              position: "relative",
            }}
          >
            {p.stage === st.id && (
              <span style={{ position: "absolute", top: 10, right: 10, color: "var(--em)", fontWeight: 700 }}>✓</span>
            )}
            <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--paper)", marginBottom: 4 }}>
              {st.label}
            </div>
            <div style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.4 }}>{st.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );

  // STEP 8: Bank Loan Plan
  const renderStepLoan = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ padding: "10px 14px", background: "var(--panel2)", borderRadius: 6, border: "1px solid var(--line2)", fontSize: 12.5, color: "var(--txt)" }}>
        ℹ️ <b>Financing Mode:</b> Selecting "No loan" will not exclude schemes. Subsidy360 evaluates both credit-linked schemes (requiring a bank loan to release capital margin subsidy) and direct grant / DBT schemes.
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {LOAN_OPTIONS.map(lo => (
          <div
            key={lo.id}
            onClick={() => setP(prev => ({ ...prev, loan: lo.id }))}
            style={{
              padding: "14px 18px",
              borderRadius: 6,
              border: p.loan === lo.id ? "2px solid var(--em)" : "1px solid var(--line)",
              background: p.loan === lo.id ? "var(--panel2)" : "var(--panel)",
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transition: "all .15s ease",
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--paper)", marginBottom: 2 }}>
                {lo.label}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{lo.desc}</div>
            </div>
            {p.loan === lo.id && <span style={{ color: "var(--em)", fontWeight: 700, fontSize: 16 }}>✓</span>}
          </div>
        ))}
      </div>
    </div>
  );

  // STEP 9: Intelligent Profile Specifics (Adaptive Conditional Questions)
  const renderStepSpecifics = () => {
    const s = p.specifics || {};

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ padding: "10px 14px", background: "var(--panel2)", borderRadius: 6, border: "1px solid var(--line2)", fontSize: 12.5 }}>
          ✨ <b>Tailored Questions:</b> Based on your selected profile, these questions help identify specialized schemes and statutory concessions. All questions in this step are optional.
        </div>

        {/* Agriculture Section */}
        {hasAgri && (
          <div className="panel" style={{ padding: 18 }}>
            <div className="tt" style={{ color: "var(--paper)", fontSize: 12, marginBottom: 12, fontWeight: 700 }}>
              🌾 AGRICULTURE & FARMING CRITERIA:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>LANDHOLDING SIZE:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.agriculture.landholding.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.landholding === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("landholding", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>LAND TITLE / OWNERSHIP:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.agriculture.landOwnership.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.landOwnership === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("landOwnership", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>IRRIGATION AVAILABILITY:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.agriculture.irrigation.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.irrigation === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("irrigation", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>PRIMARY AGRICULTURAL SUPPORT REQUIREMENT:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.agriculture.agriNeed.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.agriNeed === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("agriNeed", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MSME & Business Section */}
        {hasBusiness && (
          <div className="panel" style={{ padding: 18 }}>
            <div className="tt" style={{ color: "var(--paper)", fontSize: 12, marginBottom: 12, fontWeight: 700 }}>
              🏭 MSME, BUSINESS & STARTUP CRITERIA:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>BUSINESS SECTOR:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.msme.sector.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.sector === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("sector", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>UDYAM REGISTRATION STATUS:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.msme.udyamStatus.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.udyamStatus === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("udyamStatus", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>ORGANIZATION / ENTITY TYPE:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.msme.entityType.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.entityType === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("entityType", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Women Entrepreneur Section */}
        {hasWomen && (
          <div className="panel" style={{ padding: 18 }}>
            <div className="tt" style={{ color: "var(--paper)", fontSize: 12, marginBottom: 12, fontWeight: 700 }}>
              👩‍💼 WOMEN ENTREPRENEUR DETAILS:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>FEMALE OWNERSHIP SHARE:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.women.ownershipStake.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.ownershipStake === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("ownershipStake", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Student Section */}
        {hasStudent && (
          <div className="panel" style={{ padding: 18 }}>
            <div className="tt" style={{ color: "var(--paper)", fontSize: 12, marginBottom: 12, fontWeight: 700 }}>
              🎓 STUDENT & EDUCATION CRITERIA:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>CURRENT EDUCATION LEVEL:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.student.educationLevel.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.educationLevel === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("educationLevel", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>INSTITUTION TYPE:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.student.institutionType.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.institutionType === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("institutionType", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Household Section */}
        {hasHousehold && (
          <div className="panel" style={{ padding: 18 }}>
            <div className="tt" style={{ color: "var(--paper)", fontSize: 12, marginBottom: 12, fontWeight: 700 }}>
              🏠 HOUSEHOLD & EMPLOYMENT STATUS:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>EMPLOYMENT STATUS:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.household.employmentStatus.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.employmentStatus === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("employmentStatus", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tt" style={{ display: "block", marginBottom: 6 }}>SPECIFIC WELFARE REQUIREMENT:</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CONDITIONAL_OPTIONS.household.specificNeed.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${s.specificNeed === opt.id ? "on" : ""}`}
                      onClick={() => setSpecificField("specificNeed", opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PwD Section */}
        {hasPwD && (
          <div className="panel" style={{ padding: 18 }}>
            <div className="tt" style={{ color: "var(--paper)", fontSize: 12, marginBottom: 12, fontWeight: 700 }}>
              ♿ DISABILITY CERTIFICATION & UDID:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {CONDITIONAL_OPTIONS.pwd.disabilityPercent.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  className={`chip ${s.disabilityPercent === opt.id ? "on" : ""}`}
                  onClick={() => setSpecificField("disabilityPercent", opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // STEP 10: Special Quotas & Demographics (Optional)
  const renderStepDemographics = () => {
    const d = p.demographics || {};
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ padding: "12px 14px", background: "var(--panel2)", borderRadius: 6, border: "1px solid var(--line2)", fontSize: 12.5, lineHeight: 1.5 }}>
          🛡️ <b>Affirmative Action & Enhanced Subsidies:</b>
          <div style={{ marginTop: 4, color: "var(--muted)" }}>
            Central and State Government guidelines provide <b>enhanced subsidy rates (+10%–25%)</b>, lower own-contribution margin (e.g. 5% instead of 10% under PMEGP), and dedicated reservations for SC, ST, OBC, Women, Divyangjan and Minority beneficiaries. Providing this is completely optional.
          </div>
        </div>

        <div>
          <label className="tt" style={{ display: "block", marginBottom: 8 }}>SOCIAL CATEGORY (COMMUNITY / RESERVATION):</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
            {DEMOGRAPHICS_OPTIONS.socialCategory.map(opt => (
              <div
                key={opt.id}
                onClick={() => setDemoField("socialCategory", opt.id)}
                style={{
                  padding: "10px 12px",
                  borderRadius: 6,
                  border: d.socialCategory === opt.id ? "2px solid var(--em)" : "1px solid var(--line)",
                  background: d.socialCategory === opt.id ? "var(--panel2)" : "var(--panel)",
                  cursor: "pointer",
                  transition: "all .15s ease",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 12.5, color: "var(--paper)", marginBottom: 2 }}>
                  {opt.label}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{opt.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>
          <label className="tt" style={{ display: "block", marginBottom: 8 }}>GENDER (OPTIONAL):</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
            {DEMOGRAPHICS_OPTIONS.gender.map(opt => (
              <div
                key={opt.id}
                onClick={() => setDemoField("gender", opt.id)}
                style={{
                  padding: "10px 12px",
                  borderRadius: 6,
                  border: d.gender === opt.id ? "2px solid var(--em)" : "1px solid var(--line)",
                  background: d.gender === opt.id ? "var(--panel2)" : "var(--panel)",
                  cursor: "pointer",
                  transition: "all .15s ease",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 12.5, color: "var(--paper)", marginBottom: 2 }}>
                  {opt.label}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{opt.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  /* =========================================================================
   * STEP MANAGER OBJECT
   * ========================================================================= */
  const stepsList = [
    {
      title: "Step 1: State or Union Territory",
      q: "Which state or union territory are you in?",
      render: renderStepState,
      canContinue: Boolean(p.state),
    },
    {
      title: "Step 2: District & Location Classification",
      q: p.state ? `Which district and area in ${p.state}?` : "District and area classification",
      render: renderStepDistrict,
      canContinue: true,
      optional: true,
    },
    {
      title: "Step 3: Beneficiary Profile",
      q: "What describes you best?",
      render: renderStepApplicant,
      canContinue: (p.applicants && p.applicants.length > 0) || Boolean(p.applicant),
    },
    {
      title: "Step 4: Support Category",
      q: "Which support category is your need in?",
      render: renderStepSector,
      canContinue: (p.sectors && p.sectors.length > 0) || Boolean(p.sector),
    },
    {
      title: "Step 5: Annual Income & Turnover",
      q: "Annual household income & business turnover range?",
      render: renderStepIncome,
      canContinue: Boolean(p.income),
    },
    {
      title: "Step 6: Project / Investment Cost",
      q: "What is your estimated project or investment cost?",
      render: renderStepInvest,
      canContinue: p.invest != null,
    },
    {
      title: "Step 7: Activity Stage",
      q: "Is this a new or existing activity?",
      render: renderStepStage,
      canContinue: Boolean(p.stage),
    },
    {
      title: "Step 8: Bank Loan Financing",
      q: "Will you take a bank loan?",
      render: renderStepLoan,
      canContinue: p.loan != null,
    },
    {
      title: "Step 9: Tailored Category Specifics",
      q: "Tailored questions for your selected profile",
      render: renderStepSpecifics,
      canContinue: true,
      optional: true,
      skipCondition: !showSpecificsStep,
    },
    {
      title: "Step 10: Special Quotas & Demographics",
      q: "Special category & affirmative action benefits (optional)",
      render: renderStepDemographics,
      canContinue: true,
      optional: true,
    },
  ];

  /* =========================================================================
   * RESULTS DASHBOARD (Point 10 & 12)
   * ========================================================================= */
  if (step >= TOTAL_STEPS || step === 99) {
    const activeSchemeId = selectedSchemeId || displayedMatches[0]?.s?.id || SCHEMES[0]?.id;
    const currentMatch = ranked.find(r => r.s.id === activeSchemeId) || ranked[0];
    const currentScheme = currentMatch?.s || SCHEMES[0];
    const currentScore = currentMatch?.m?.score ?? 0;
    const matchCat = currentMatch?.m?.matchCategory || "possible";
    const grade = matchCat === "likely" ? "Likely Match" : matchCat === "possible" ? "Possible Match" : "Unlikely Match";

    const R = 62, C = 2 * Math.PI * R;

    return (
      <div className="fadein" style={{ padding: "30px 0" }}>
        {/* Statutory Economics / Government Disclaimer Banner */}
        <div style={{
          padding: "12px 16px",
          background: "var(--panel2)",
          border: "1px solid var(--line2)",
          borderRadius: 6,
          marginBottom: 20,
          fontSize: 12.5,
          color: "var(--txt)",
          lineHeight: 1.5,
          display: "flex",
          gap: 10,
          alignItems: "flex-start",
        }}>
          <span style={{ fontSize: 16 }}>⚖️</span>
          <div>
            <b>Official Eligibility Notice:</b> Subsidy360 evaluates government schemes against published departmental guidelines, official criteria, and recorded statutory ceilings. It does not issue official approvals or guarantee subsidies. Final eligibility, appraisal, and financial sanction rest solely with the competent Central or State Government department.
          </div>
        </div>

        {/* Profile Overview Bar */}
        <div className="panel" style={{ padding: "14px 18px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <span className="tt" style={{ marginRight: 4 }}>YOUR ACTIVE PROFILE:</span>
            {p.state && <span className="badge b-official">📍 {p.state}{p.district ? ` (${p.district})` : ""}</span>}
            {(p.applicants || []).slice(0, 3).map(a => (
              <span key={a} className="badge b-verified">{appLabel(a)}</span>
            ))}
            {(p.sectors || []).slice(0, 2).map(sec => (
              <span key={sec} className="badge b-central">{SECTORS.find(s => s.id === sec)?.label || sec}</span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="btn sec"
              style={{ fontSize: 12, padding: "6px 12px" }}
              onClick={() => { setStep(0); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            >
              ✏️ Edit answers
            </button>
            <button
              className="btn ghost"
              style={{ fontSize: 12, padding: "6px 10px" }}
              onClick={handleResetProfile}
            >
              Redo profile
            </button>
          </div>
        </div>

        {/* Match Category Tabs (Likely, Possible, Unlikely, All) */}
        <div className="match-tabs">
          <button
            id="tour-elig-tab-likely"
            type="button"
            className={`match-tab-btn likely ${resultFilterTab === "likely" ? "active" : ""}`}
            onClick={() => setResultFilterTab("likely")}
          >
            🟢 Likely Match ({matchCounts.likely})
          </button>
          <button
            type="button"
            className={`match-tab-btn possible ${resultFilterTab === "possible" ? "active" : ""}`}
            onClick={() => setResultFilterTab("possible")}
          >
            🟡 Possible Match ({matchCounts.possible})
          </button>
          <button
            type="button"
            className={`match-tab-btn unlikely ${resultFilterTab === "unlikely" ? "active" : ""}`}
            onClick={() => setResultFilterTab("unlikely")}
          >
            ⚪ Unlikely Match ({matchCounts.unlikely})
          </button>
          <button
            type="button"
            className={`match-tab-btn ${resultFilterTab === "all" ? "active" : ""}`}
            onClick={() => setResultFilterTab("all")}
          >
            All Evaluated Schemes ({matchCounts.total})
          </button>
        </div>

        {/* Search within matched schemes */}
        <div style={{ marginBottom: 18 }}>
          <input
            type="text"
            className="txt"
            placeholder={`Search among ${displayedMatches.length} schemes in ${resultFilterTab === "likely" ? "Likely Matches" : resultFilterTab === "possible" ? "Possible Matches" : "Evaluated Schemes"} (e.g. PMEGP, Solar, Mudra, Subsidy, Ministry)...`}
            value={resultSearchQuery}
            onChange={(e) => setResultSearchQuery(e.target.value)}
          />
        </div>

        {/* Two-Column Main Content */}
        <div className="two-col" style={{ alignItems: "start" }}>
          {/* Left Column: Spotlight Scheme with Complete Field Breakdown & Real Cost Calculator */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Top Match Card */}
            <div className="panel" style={{ padding: 22, display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
              <div className="ringwrap">
                <svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label={`Match fit ${currentScore}%`}>
                  <circle cx="75" cy="75" r={R} fill="none" stroke="#D7E2D6" strokeWidth="9" />
                  <circle
                    cx="75" cy="75" r={R} fill="none"
                    stroke={matchCat === "likely" ? "#1B5E20" : matchCat === "possible" ? "#C98D3C" : "#78909C"}
                    strokeWidth="9"
                    strokeDasharray={C}
                    strokeDashoffset={C * (1 - currentScore / 100)}
                    strokeLinecap="round"
                    transform="rotate(-90 75 75)"
                    style={{ transition: "stroke-dashoffset .8s ease" }}
                  />
                </svg>
                <div className="num">
                  <span className="mono" style={{ fontSize: 32, fontWeight: 700, color: "var(--paper)" }}>{currentScore}%</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: matchCat === "likely" ? "#1B5E20" : matchCat === "possible" ? "#C98D3C" : "var(--muted)" }}>
                    {grade}
                  </span>
                </div>
              </div>

              <div style={{ flex: 1, minWidth: "min(100%, 220px)" }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                  <span className="badge b-official">{currentScheme.level} Government</span>
                  {currentScheme.states === "all" ? (
                    <span className="badge b-central">All India</span>
                  ) : (
                    <span className="badge b-state">{Array.isArray(currentScheme.states) ? currentScheme.states.join(", ") : currentScheme.states}</span>
                  )}
                  {currentScheme.status && <span className="badge b-verified">{currentScheme.status}</span>}
                </div>

                <div style={{ fontFamily: "var(--serif)", fontWeight: 700, fontSize: 21, color: "var(--paper)", lineHeight: 1.25 }}>
                  {currentScheme.short}
                </div>
                <div style={{ fontSize: 13, color: "var(--txt)", marginTop: 3 }}>
                  {currentScheme.name}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)", margin: "4px 0 12px" }}>
                  🏛️ {currentScheme.dept || "Nodal Department"}
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn pri" style={{ fontSize: 12.5, padding: "8px 14px" }} onClick={() => go("intel", currentScheme.id)}>
                    View Intelligence →
                  </button>
                  {currentScheme.sourceUrl && (
                    <a
                      href={currentScheme.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn sec"
                      style={{ fontSize: 12.5, padding: "8px 14px", textDecoration: "none" }}
                    >
                      Official Portal ↗
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Complete Scheme Specifications (Point 10 required fields) */}
            <div className="panel" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="tt" style={{ fontSize: 12, fontWeight: 700, color: "var(--paper)" }}>
                SCHEME SPECIFICATIONS & ELIGIBILITY DETAILS
              </div>

              {/* Main Benefits */}
              <div>
                <span className="tt" style={{ display: "block", marginBottom: 3 }}>MAIN BENEFITS:</span>
                <div style={{ fontSize: 13.5, color: "var(--txt)", lineHeight: 1.5, background: "var(--panel2)", padding: "10px 12px", borderRadius: 6 }}>
                  {currentScheme.benefit ? (
                    <StructuredLines text={currentScheme.benefit} previewCount={4} />
                  ) : (
                    "Financial assistance / subsidy as per departmental norms"
                  )}
                </div>
              </div>

              {/* Recorded Eligibility Conditions */}
              {currentScheme.eligibility && (
                <div>
                  <span className="tt" style={{ display: "block", marginBottom: 3 }}>RECORDED ELIGIBILITY CONDITIONS:</span>
                  <div style={{ fontSize: 13, color: "var(--txt)", lineHeight: 1.5, background: "var(--bg2)", padding: "10px 12px", borderRadius: 6, border: "1px solid var(--line)" }}>
                    {currentScheme.eligibility.split(/;\s*|\n+/).map((cond, idx) => (
                      <div key={idx} style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                        <span style={{ color: "var(--cy)" }}>•</span>
                        <span><RichText text={cond.trim()} /></span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Why the Applicant Matched */}
              {currentMatch?.m?.whyMatched && currentMatch.m.whyMatched.length > 0 && (
                <div style={{ borderLeft: "3px solid #1B5E20", paddingLeft: 12 }}>
                  <span className="tt" style={{ display: "block", marginBottom: 4, color: "#1B5E20", fontWeight: 700 }}>
                    ✓ WHY YOU MATCHED THIS SCHEME:
                  </span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {currentMatch.m.whyMatched.map((w, i) => (
                      <div key={i} style={{ fontSize: 12.5, color: "var(--txt)" }}>
                        <span style={{ color: "#1B5E20", fontWeight: 700, marginRight: 6 }}>✔</span>
                        {w}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conditions that still need verification */}
              {currentMatch?.m?.verificationNeeded && currentMatch.m.verificationNeeded.length > 0 && (
                <div style={{ borderLeft: "3px solid #C98D3C", paddingLeft: 12 }}>
                  <span className="tt" style={{ display: "block", marginBottom: 4, color: "#C98D3C", fontWeight: 700 }}>
                    ⚠️ CONDITIONS STILL NEEDING VERIFICATION:
                  </span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {currentMatch.m.verificationNeeded.map((v, i) => (
                      <div key={i} style={{ fontSize: 12.5, color: "var(--txt)" }}>
                        <span style={{ color: "#C98D3C", fontWeight: 700, marginRight: 6 }}>!</span>
                        {v}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Required Documents */}
              <div>
                <span className="tt" style={{ display: "block", marginBottom: 4 }}>REQUIRED DOCUMENTS:</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(currentScheme.docs && currentScheme.docs.length > 0
                    ? currentScheme.docs
                    : [
                      "Aadhaar Card / Photo ID",
                      `Proof of Residence / Domicile in ${currentScheme.states === "all" ? "India" : (Array.isArray(currentScheme.states) ? currentScheme.states.join(", ") : "State")}`,
                      "Active Bank Passbook / Mandate (Aadhaar Linked)",
                      "Project / Quotation estimate or Scheme Specific Form",
                    ]
                  ).map((doc, idx) => (
                    <span key={idx} className="badge b-central" style={{ fontSize: 11, padding: "3px 8px" }}>
                      📄 {doc}
                    </span>
                  ))}
                </div>
              </div>

              {/* Application Process & Portal Links */}
              <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12, fontSize: 12 }}>
                <div>
                  <span className="tt" style={{ display: "block", marginBottom: 2 }}>OFFICIAL SOURCE & APPLICATION:</span>
                  {currentScheme.sourceUrl ? (
                    <a
                      href={currentScheme.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--cy)", textDecoration: "underline", wordBreak: "break-all" }}
                    >
                      {currentScheme.source || "Official Portal"} ↗
                    </a>
                  ) : (
                    <span>{currentScheme.source || "Official Portal Record"}</span>
                  )}
                </div>
                <div>
                  <span className="tt" style={{ display: "block", marginBottom: 2 }}>LAST RECORD VERIFIED:</span>
                  <span style={{ color: "var(--txt)" }}>{currentScheme.verified || "Official government record"}</span>
                </div>
              </div>
            </div>

            {/* REAL COST CALCULATOR */}
            <RealCostCalculator scheme={currentScheme} profile={p} />

            {/* Transparent Criteria Breakdown */}
            <div className="panel" style={{ padding: "14px 20px" }}>
              <div className="tt" style={{ padding: "6px 0 10px", fontSize: 11.5, color: "var(--paper)", fontWeight: 700 }}>
                CRITERIA-BY-CRITERIA TRANSPARENT BREAKDOWN ({currentScore}% FIT)
              </div>
              {currentMatch?.m?.checks?.map(c => <Check key={c.k} c={c} />)}
            </div>

            {/* Self-Eligibility Checklist */}
            <SelfEligibilityChecklist
              scheme={currentScheme}
              match={currentMatch?.m}
              profile={p}
              onOpenIntel={(id) => go("intel", id || currentScheme.id)}
              onSelectScheme={(id) => setSelectedSchemeId(id)}
            />
          </div>

          {/* Right Column: Ranked Schemes List under the active tab */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 6 }}>
              <div className="tt" style={{ textTransform: "uppercase" }}>
                {resultFilterTab === "likely" ? "Likely Matches" : resultFilterTab === "possible" ? "Possible Matches" : resultFilterTab === "unlikely" ? "Unlikely Matches" : "All Schemes"} ({displayedMatches.length})
              </div>
              <span style={{ fontSize: 11, color: "var(--muted)" }}>Click to calculate</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {displayedMatches.length === 0 && (
                <div className="panel" style={{ padding: 20, textAlign: "center" }} role="status">
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--paper)", marginBottom: 6 }}>No schemes matched in this tab.</div>
                  <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 12 }}>Clear your search or switch to All Evaluated Schemes.</div>
                  <button
                    type="button"
                    className="btn sec"
                    onClick={() => { setResultSearchQuery(""); setResultFilterTab("all"); }}
                  >
                    Show all evaluated schemes
                  </button>
                </div>
              )}
              {displayedMatches.slice(0, 45).map(({ s, m }) => {
                const isSelected = s.id === currentScheme.id;
                const scoreColor = m.matchCategory === "likely" ? "#1B5E20" : m.matchCategory === "possible" ? "#C98D3C" : "#78909C";

                return (
                  <div
                    key={s.id}
                    className="panel"
                    onClick={() => {
                      setSelectedSchemeId(s.id);
                      window.scrollTo({ top: 120, behavior: "smooth" });
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setSelectedSchemeId(s.id); }}
                    style={{
                      padding: "12px 14px",
                      textAlign: "left",
                      cursor: "pointer",
                      color: "var(--txt)",
                      display: "block",
                      width: "100%",
                      borderRadius: 6,
                      border: isSelected ? "2px solid var(--em)" : "1px solid var(--line)",
                      background: isSelected ? "var(--panel2)" : "var(--panel)",
                      boxShadow: isSelected ? "0 4px 14px rgba(31, 59, 46, 0.12)" : "var(--card-shadow)",
                      transition: "all .15s ease",
                      outline: "none",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 6, alignItems: "center" }}>
                      <span style={{ fontWeight: isSelected ? 700 : 600, fontSize: 13.5, color: isSelected ? "var(--paper)" : "var(--txt)" }}>
                        {s.short}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {isSelected && (
                          <span className="badge b-official" style={{ fontSize: 9, padding: "1px 5px" }}>
                            SELECTED ✓
                          </span>
                        )}
                        <span className="mono" style={{ fontSize: 12.5, color: scoreColor, fontWeight: 700 }}>
                          {m.score}%
                        </span>
                      </div>
                    </div>
                    <div className="progress"><i style={{ width: `${m.score}%`, background: scoreColor }} /></div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, fontSize: 11, color: "var(--muted)" }}>
                      <span>{s.level} · {s.maxBenefitL != null ? `Max ${fmtL(s.maxBenefitL)}` : "Scale-based"}</span>
                      <button
                        type="button"
                        className="btn ghost"
                        style={{ fontSize: 10.5, padding: "1px 4px" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          go("intel", s.id);
                        }}
                      >
                        Intel →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================================
   * WIZARD QUESTION VIEW (Steps 0 through 9)
   * ========================================================================= */
  const curStep = stepsList[step];
  const progressPercent = Math.round(((step) / stepsList.length) * 100);

  return (
    <div className="fadein" style={{ padding: "40px 0", maxWidth: 840, margin: "0 auto" }}>
      {/* Progress & Eyebrow */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
        <div className="eyebrow em">{curStep.title}</div>
        <div className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
          Step {step + 1} of {stepsList.length} ({progressPercent}%)
        </div>
      </div>

      <div className="progress" style={{ maxWidth: "100%", marginBottom: 24 }}>
        <i style={{ width: `${progressPercent}%` }} />
      </div>

      <h2 className="sec" style={{ marginBottom: 18 }}>{curStep.q}</h2>

      {/* Current Step Content */}
      <div style={{ marginBottom: 28 }}>
        {curStep.render()}
      </div>

      {/* Navigation Buttons: Back, Continue, Skip */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--line)", paddingTop: 20, flexWrap: "wrap", gap: 10 }}>
        <div>
          {step > 0 && (
            <button
              type="button"
              className="btn sec"
              onClick={() => {
                setStep(s => {
                  let prevStep = s - 1;
                  // If previous step was skipped, skip backwards over it
                  if (stepsList[prevStep]?.skipCondition) prevStep--;
                  return Math.max(0, prevStep);
                });
                window.scrollTo({ top: 120, behavior: "smooth" });
              }}
            >
              ← Back
            </button>
          )}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          {curStep.optional && step < stepsList.length - 1 && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                const nxt = step + 1;
                setStep(nxt);
                window.scrollTo({ top: 120, behavior: "smooth" });
              }}
            >
              Skip optional questions →
            </button>
          )}

          <button
            id="tour-elig-continue"
            type="button"
            className="btn pri"
            disabled={!curStep.canContinue && !curStep.optional}
            onClick={() => {
              let nxt = step + 1;
              // If next step is conditional and skipped, skip over it
              if (stepsList[nxt]?.skipCondition) nxt++;

              if (nxt >= stepsList.length) {
                setProfile(p);
                setStep(99);
              } else {
                setStep(nxt);
              }
              window.scrollTo({ top: 120, behavior: "smooth" });
            }}
          >
            {step === stepsList.length - 1 ? "Show my matches →" : "Continue →"}
          </button>
        </div>
      </div>
    </div>
  );
}
