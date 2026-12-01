import { APPLICANTS, SECTORS, INVEST_BANDS } from "../data/constants.js";
import { fmtL, appLabel } from "./format.js";
import { normalizeStateName } from "../data/indiaLocations.js";

function normKey(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

/* Informational match only — never an official eligibility decision.
 * Evaluates schemes against actual recorded government criteria.
 */
export function matchScheme(s, p = {}) {
  const hasProfile = Boolean(
    p && (
      p.state ||
      (Array.isArray(p.applicants) && p.applicants.length > 0) ||
      p.applicant ||
      (Array.isArray(p.sectors) && p.sectors.length > 0) ||
      p.sector ||
      p.income ||
      p.turnover ||
      p.invest != null ||
      p.stage ||
      p.loan != null
    )
  );
  const checks = [];
  const whyMatched = [];
  const verificationNeeded = [];
  let pass = 0, total = 0;
  let hardMismatch = false;

  // 1. Location (State, District & Area Type)
  if (p.state) {
    total += 2;
    const pNorm = normKey(normalizeStateName(p.state));
    const isCentral = s.level === "Central" || s.states === "all";
    const stateMatches = isCentral || (Array.isArray(s.states) && s.states.some(st => normKey(st) === pNorm || st === "all"));

    let districtMatches = true;
    let distNote = "";
    if (p.district) {
      const schemeText = `${s.name || ""} ${s.short || ""} ${s.description || ""} ${s.eligibility || ""}`.toLowerCase();
      const dNorm = p.district.toLowerCase();
      if (schemeText.includes(dNorm)) {
        distNote = ` · Targeted in ${p.district}`;
        whyMatched.push(`Specifically targeted for ${p.district} district`);
      }
    }

    if (stateMatches) {
      pass += 2;
      const note = isCentral
        ? `Available nationally across India (including ${p.state}${distNote})`
        : `State Scheme for ${p.state}${p.district ? ` (${p.district})` : ""}${distNote}`;
      checks.push({ k: "Location", state: "ok", note });
      whyMatched.push(isCentral ? `Central Government programme active in ${p.state}` : `Dedicated ${p.state} State Government scheme`);
    } else {
      hardMismatch = true;
      const targetStates = Array.isArray(s.states) ? s.states.join(", ") : "specific states";
      checks.push({ k: "Location", state: "warn", note: `Restricted to ${targetStates}` });
    }

    // Area classification (Rural / Urban)
    if (p.areaType && p.areaType !== "any") {
      const schemeText = `${s.name || ""} ${s.description || ""} ${s.eligibility || ""} ${s.sectorLabel || ""}`.toLowerCase();
      const isRuralScheme = /rural|gramin|panchayat|village/i.test(schemeText);
      const isUrbanScheme = /urban|shehri|municip|city|smart city/i.test(schemeText);

      if (p.areaType === "rural" && isRuralScheme) {
        whyMatched.push("Specially designed for rural / village areas");
      } else if (p.areaType === "urban" && isUrbanScheme) {
        whyMatched.push("Specifically caters to urban / municipal areas");
      } else if (p.areaType === "urban" && /\b(gramin|rural)\b/i.test(s.name || "") && !isUrbanScheme) {
        hardMismatch = true;
        checks.push({ k: "Area", state: "warn", note: "Rural / Gramin scheme — urban households are excluded" });
      } else if (p.areaType === "rural" && /\b(urban|shehri)\b/i.test(s.name || "") && !isRuralScheme) {
        hardMismatch = true;
        checks.push({ k: "Area", state: "warn", note: "Urban / Shehri scheme — rural households are excluded" });
      }
    }
  } else {
    checks.push({ k: "Location", state: "na", note: "State not specified" });
    verificationNeeded.push("Confirm state/domicile requirements with local authority");
  }

  // 2. Beneficiary Profile(s)
  const selectedApplicants = Array.isArray(p.applicants) && p.applicants.length > 0
    ? p.applicants
    : p.applicant ? [p.applicant] : [];

  if (selectedApplicants.length > 0) {
    total += 2;
    const schemeApplicants = Array.isArray(s.applicants) ? s.applicants : [];
    const schemeFullText = `${s.name || ""} ${s.short || ""} ${s.description || ""} ${s.eligibility || ""} ${s.category || ""}`.toLowerCase();

    // Check matches against each profile
    const matchedProfiles = [];
    for (const app of selectedApplicants) {
      if (app === "other") continue;
      let matched = schemeApplicants.includes(app);

      // Semantic aliases
      if (!matched) {
        if (app === "farmer" && /farmer|kisan|krishi|cultivat|agriculture|crop|landholding/i.test(schemeFullText)) matched = true;
        else if (app === "msme" && /msme|micro.*enterprise|small.*enterprise|industry|factory|business unit/i.test(schemeFullText)) matched = true;
        else if (app === "entrepreneur" && /startup|entrepreneur|venture|seed fund|innovation/i.test(schemeFullText)) matched = true;
        else if (app === "women" && /women|woman|girl|mahila|kanya|beti|female|maternity/i.test(schemeFullText)) matched = true;
        else if (app === "student" && /student|scholarship|school|college|education|fellowship|matric|degree/i.test(schemeFullText)) matched = true;
        else if (app === "dairy" && /dairy|cattle|cow|buffalo|livestock|animal husbandry|poultry|goat|milk/i.test(schemeFullText)) matched = true;
        else if (app === "fisher" && /fish|matsya|fisher|aqua|marine|aquaculture/i.test(schemeFullText)) matched = true;
        else if (app === "artisan" && /artisan|craft|handicraft|handloom|weaver|khadi|tradition/i.test(schemeFullText)) matched = true;
        else if (app === "pwd" && /disab|handicap|divyang|blind|deaf|pwd/i.test(schemeFullText)) matched = true;
        else if (app === "senior" && /senior citizen|old age|elder|vayo|vridh|pension/i.test(schemeFullText)) matched = true;
        else if (app === "cooperative" && /cooperat|sahakar|pacs|society/i.test(schemeFullText)) matched = true;
        else if (app === "shg" && /shg|self.*help|joint liability|community/i.test(schemeFullText)) matched = true;
        else if (app === "fpo" && /fpo|farmer producer|fpc/i.test(schemeFullText)) matched = true;
        else if (app === "worker" && /worker|labour|unorganised|safai|salaried|wage|employment/i.test(schemeFullText)) matched = true;
        else if (app === "household" && (/household|family|citizen|resident|individual|pension|bpl|ration|housing/i.test(schemeFullText) || schemeApplicants.includes("household") || schemeApplicants.includes("individual"))) matched = true;
      }

      if (matched) {
        matchedProfiles.push(appLabel(app));
      }
    }

    if (matchedProfiles.length > 0) {
      pass += 2;
      checks.push({
        k: "Applicant",
        state: "ok",
        note: `Matches profile: ${matchedProfiles.join(", ")}`
      });
      whyMatched.push(`Directly targets your profile (${matchedProfiles.join(", ")})`);
    } else {
      // General open schemes
      if (schemeApplicants.includes("household") || schemeApplicants.includes("citizen") || schemeApplicants.length === 0) {
        pass += 1;
        checks.push({
          k: "Applicant",
          state: "ok",
          note: "Broad citizen / household eligibility"
        });
        whyMatched.push("Broadly accessible public assistance scheme");
      } else {
        const targetList = schemeApplicants.map(appLabel).join(", ") || "specific beneficiary groups";
        checks.push({
          k: "Applicant",
          state: "warn",
          note: `Scheme focuses on: ${targetList}`
        });
        verificationNeeded.push(`Verify target beneficiary category: ${targetList}`);
      }
    }
  } else {
    checks.push({ k: "Applicant", state: "na", note: "No profile selected" });
  }

  // 3. Support Category (Sectors)
  const selectedSectors = Array.isArray(p.sectors) && p.sectors.length > 0
    ? p.sectors
    : p.sector ? [p.sector] : [];

  if (selectedSectors.length > 0) {
    total += 2;
    const schemeSectors = Array.isArray(s.sectors) ? s.sectors : [];
    const matchedSectors = selectedSectors.filter(sec => schemeSectors.includes(sec));

    if (matchedSectors.length > 0 || schemeSectors.length === 0) {
      pass += 2;
      const label = matchedSectors.length > 0
        ? matchedSectors.map(id => SECTORS.find(x => x.id === id)?.label || id).join(", ")
        : (s.sectorLabel || "General Support");
      checks.push({ k: "Category", state: "ok", note: label });
      whyMatched.push(`Aligned with your support category (${label})`);
    } else {
      checks.push({
        k: "Category",
        state: "warn",
        note: s.sectorLabel || "Different support category"
      });
    }
  } else {
    checks.push({ k: "Category", state: "na", note: "No category filter applied" });
  }

  // 4. Annual Income & Business Turnover
  // Only filter when scheme actually has an income requirement!
  total += 1;
  if (!s.incomeCapL || s.incomeCapL <= 0) {
    pass += 1;
    checks.push({
      k: "Income",
      state: "ok",
      note: "No income ceiling reported (open to all income levels)"
    });
    whyMatched.push("Open to all income brackets with no statutory ceiling");
  } else {
    // Scheme has an explicit income cap in Lakhs
    if (p.income && p.income !== "na" && p.income !== "unknown") {
      const capUpper = p.income === "u1" ? 1 : p.income === "u3" ? 3 : p.income === "u8" ? 8 : p.income === "u18" ? 18 : 999;
      if (capUpper <= s.incomeCapL) {
        pass += 1;
        checks.push({
          k: "Income",
          state: "ok",
          note: `Income satisfies scheme ceiling of ₹${s.incomeCapL} lakh / yr`
        });
        whyMatched.push(`Reported income falls within the ₹${s.incomeCapL} lakh statutory ceiling`);
      } else {
        checks.push({
          k: "Income",
          state: "warn",
          note: `Exceeds reported ceiling of ₹${s.incomeCapL} lakh / yr`
        });
        verificationNeeded.push(`Scheme specifies an income cap of ₹${s.incomeCapL} lakh/yr (Income Certificate required)`);
      }
    } else {
      // User preferred not to disclose or not sure
      checks.push({
        k: "Income",
        state: "na",
        note: `Ceiling ₹${s.incomeCapL} lakh / yr (verification required)`
      });
      verificationNeeded.push(`Check income limit (official ceiling: ₹${s.incomeCapL} lakh / yr)`);
    }
  }

  // 5. Planned Project / Investment Size
  total += 1;
  if (p.invest == null || p.invest === -1) {
    // Not decided yet or not reported
    pass += 1;
    checks.push({
      k: "Investment",
      state: "ok",
      note: s.investMaxL > 0 ? `Max eligible project cost: ${fmtL(s.investMaxL)}` : "No investment limit reported"
    });
  } else {
    const v = INVEST_BANDS.find(b => b.id === p.invest)?.v ?? 0;
    if (!s.investMaxL && !s.investMinL) {
      pass += 1;
      checks.push({ k: "Investment", state: "ok", note: "No investment limit reported (open)" });
      whyMatched.push("Accommodates your estimated project/investment scale");
    } else if (s.investMaxL > 0) {
      const min = s.investMinL || 0;
      const max = s.investMaxL;
      const ok = (v >= min && v <= max) || (v === 0 && min === 0);
      if (ok) {
        pass += 1;
        checks.push({ k: "Investment", state: "ok", note: `Within eligible range (${fmtL(min)} – ${fmtL(max)})` });
        whyMatched.push(`Estimated investment fits scheme scale (${fmtL(min)} – ${fmtL(max)})`);
      } else {
        checks.push({ k: "Investment", state: "warn", note: `Scheme range: ${fmtL(min)} – ${fmtL(max)}` });
        verificationNeeded.push(`Project cost appraisal: official scheme limits are ${fmtL(min)} – ${fmtL(max)}`);
      }
    } else {
      pass += 1;
      checks.push({ k: "Investment", state: "ok", note: "Eligible project scale" });
    }
  }

  // 6. Activity Stage (New, Existing, Modernisation, etc.)
  total += 1;
  if (p.stage && p.stage !== "na") {
    if (s.newBusinessOnly) {
      if (p.stage === "new") {
        pass += 1;
        checks.push({ k: "Stage", state: "ok", note: "New unit / first-time activity (required)" });
        whyMatched.push("New / first-time venture satisfies scheme requirement");
      } else {
        checks.push({
          k: "Stage",
          state: "warn",
          note: "Scheme primarily funds new / greenfield units"
        });
        verificationNeeded.push("Check whether expansion or modernisation component is permitted under special window");
      }
    } else {
      pass += 1;
      checks.push({ k: "Stage", state: "ok", note: "Both new & existing activities eligible" });
      whyMatched.push("Applicable to both new setups and existing operations");
    }
  } else {
    pass += 1;
    checks.push({ k: "Stage", state: "na", note: "Open to new & existing units" });
  }

  // 7. Bank Loan Plan
  total += 1;
  const isLoanNeeded = Boolean(s.loanRequired);
  if (!isLoanNeeded) {
    pass += 1;
    checks.push({
      k: "Financing",
      state: "ok",
      note: "Direct grant / DBT / subsidy — no bank loan required"
    });
    whyMatched.push("Direct government assistance (no mandatory commercial bank loan)");
  } else {
    // Scheme requires a bank loan
    const hasLoan = p.loan === "plan_loan" || p.loan === "taken_loan" || p.loan === true;
    const isOwnFunds = p.loan === "own_funds" || p.loan === false;

    if (hasLoan) {
      pass += 1;
      checks.push({
        k: "Financing",
        state: "ok",
        note: p.loan === "taken_loan" ? "Existing loan eligible for interest subvention / rebate" : "Planned bank loan satisfies credit linkage requirement"
      });
      whyMatched.push("Credit linkage plan aligns with scheme financing criteria");
    } else if (isOwnFunds) {
      // Do NOT automatically reject! Explain that financing can be routed via bank.
      checks.push({
        k: "Financing",
        state: "warn",
        note: "Credit-linked scheme: subsidy routed via bank term loan"
      });
      verificationNeeded.push("Requires a sanctioned bank loan (bank financing is mandatory for subsidy credit)");
    } else {
      checks.push({
        k: "Financing",
        state: "na",
        note: "Credit-linked: bank loan required for subsidy release"
      });
      verificationNeeded.push("Verify bank loan requirement with financing branch");
    }
  }

  // 8. Specific / Demographics Enhancements (Intelligent Matching)
  if (p.demographics) {
    const { socialCategory, gender } = p.demographics;
    const schemeText = `${s.name || ""} ${s.description || ""} ${s.eligibility || ""}`.toLowerCase();

    // Special category enhancements (SC/ST, OBC, Women, Minority)
    if ((socialCategory === "sc" || socialCategory === "st") && /sc|st|scheduled caste|scheduled tribe|tribal/i.test(schemeText)) {
      pass += 1;
      total += 1;
      whyMatched.push("Special priority / enhanced subsidy slab for SC/ST beneficiaries");
    }
    if (gender === "female" && /women|mahila|female|girl/i.test(schemeText)) {
      pass += 1;
      total += 1;
      whyMatched.push("Special 5%–15% enhanced margin money / subsidy for women entrepreneurs");
    }
  }

  // Specific criteria from conditional step (Agriculture, MSME, Student, etc.)
  if (p.specifics) {
    const spec = p.specifics;
    const schemeText = `${s.name || ""} ${s.description || ""} ${s.eligibility || ""}`.toLowerCase();

    // Small / Marginal farmer check
    if (spec.landholding === "marginal" || spec.landholding === "small") {
      if (/marginal|small farmer|sfda|kisan|pm-kisan/i.test(schemeText)) {
        whyMatched.push("Small & Marginal farmer priority eligibility satisfied");
      }
    }
    // Udyam registration
    if (spec.udyamStatus === "registered") {
      whyMatched.push("Valid Udyam Registration satisfies MSME verification");
    } else if (spec.udyamStatus === "not_registered" && /udyam|msme registration/i.test(schemeText)) {
      verificationNeeded.push("Udyam Registration required before formal subsidy release");
    }
    // Benchmark disability
    if (spec.disabilityPercent === "benchmark_40") {
      whyMatched.push("Benchmark disability (40%+) with UDID card verified for assistive schemes");
    }
  }

  // Add default verification reminders if list is empty
  if (verificationNeeded.length === 0) {
    verificationNeeded.push("Aadhaar-seeded active bank account verification");
    verificationNeeded.push(`Resident / operation proof in ${s.states === "all" ? "India" : (Array.isArray(s.states) ? s.states.join(", ") : "eligible state")}`);
    verificationNeeded.push("Submission of official application form with prescribed portal attachments");
  }

  // Compute final score and match category (never fake 100% without a profile)
  if (!hasProfile) {
    return {
      checks,
      score: null,
      matchCategory: "unassessed",
      whyMatched: [],
      verificationNeeded: Array.from(new Set(verificationNeeded)),
    };
  }

  let score = total ? Math.round((pass / total) * 100) : 50;
  if (hardMismatch) {
    score = Math.min(score, 30);
  }

  let matchCategory = "possible";
  if (score >= 70 && !hardMismatch) {
    matchCategory = "likely";
  } else if (score < 40 || hardMismatch) {
    matchCategory = "unlikely";
  } else {
    matchCategory = "possible";
  }

  return {
    checks,
    score,
    matchCategory,
    whyMatched: Array.from(new Set(whyMatched)),
    verificationNeeded: Array.from(new Set(verificationNeeded)),
  };
}
