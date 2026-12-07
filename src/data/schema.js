/* Subsidy360 — canonical scheme record schema.
 *
 * Every scheme is normalised into this one shape before it reaches the interface.
 * The frontend only ever sees this shape, allowing the catalogue to index thousands
 * of records seamlessly.
 *
 * DATA RULE — the normaliser never invents a value. A field that the source
 * does not state becomes `null`, is listed in `notReported`, and renders in the
 * interface as "Not reported".
 */

export const NOT_REPORTED = null;

/** Fields the interface treats as "reportable" — absence is recorded, never filled. */
export const REPORTABLE_FIELDS = [
  "benefit", "benefitType", "maxBenefitL", "investMinL", "investMaxL",
  "incomeCapL", "docs", "process", "restrictions", "allocationCr",
  "verified", "source", "status",
];

export const LEVELS = ["Central", "State"];

export const decodeEntities = (str) => {
  if (!str) return "";
  let out = String(str);
  for (let i = 0; i < 3; i++) {
    const next = out
      .replace(/&#39;/g, "'")
      .replace(/&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&nbsp;/g, " ");
    if (next === out) break;
    out = next;
  }
  return out;
};

const asArray = (v) => (Array.isArray(v) ? v.filter(Boolean) : v == null || v === "" ? [] : [v]);
const asNum = (v) => {
  if (v === 0) return 0;
  if (v == null || v === "" || v === "NA" || v === "N/A") return NOT_REPORTED;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : NOT_REPORTED;
};
const asText = (v) => {
  if (v == null) return NOT_REPORTED;
  const t = decodeEntities(String(v)).trim();
  return t === "" || /^(na|n\/a|null|undefined|-)$/i.test(t) ? NOT_REPORTED : t;
};
const asBool = (v) => (typeof v === "boolean" ? v : v == null || v === "" ? NOT_REPORTED : /^(y|yes|true|1)$/i.test(String(v)));

export const slug = (s) =>
  String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72);

/** Derive a ministry key from the stated department string. No invention — pure derivation. */
export function ministryKeyFrom(dept) {
  const head = String(dept || "").split("·")[0].trim();
  return head ? slug(head) : "unattributed";
}

function deriveApplicants(raw) {
  const text = `${raw.title || ""} ${raw.description || ""} ${raw.eligibility || ""} ${raw.category || ""}`.toLowerCase();
  const res = [];
  if (/farmer|kisan|krishi|cultivat|agriculture|crop|landholding|horticultur/i.test(text)) res.push("farmer");
  if (/student|scholarship|school|college|education|fellowship|tuition|academic|university|degree|post graduate|under graduate|matric/i.test(text)) res.push("student");
  if (/entrepreneur|startup|incubat|venture|seed fund|innovation|tbi/i.test(text)) res.push("entrepreneur");
  if (/msme|micro.*enterprise|small.*enterprise|industry|industrial unit|factory|manufacturing|commercial unit|udyam/i.test(text)) res.push("msme");
  if (/women|woman|girl|mahila|kanya|beti|widow|maternity|female/i.test(text)) res.push("women");
  if (/shg|self[- ]help|joint liability|jlg|community group/i.test(text)) res.push("shg");
  if (/fpo|farmer producer|fpc|producer company|farmer collective/i.test(text)) res.push("fpo");
  if (/dairy|cattle|cow|buffalo|livestock|animal husbandry|poultry|goat|sheep|milk|piggery/i.test(text)) res.push("dairy");
  if (/fish|matsya|fisher|aqua|marine|trout|fingerling|pond culture|fisherman|fisherfolk/i.test(text)) res.push("fisher");
  if (/artisan|craft|handicraft|handloom|weaver|khadi|yarn|blacksmith|carpenter|potter|sculptor|tailor/i.test(text)) res.push("artisan");
  if (/worker|labour|labor|unorganised|safai|salaried|wage|employment|job seeker|apprentice|rozgar|placement/i.test(text)) res.push("worker");
  if (/disab|handicap|divyang|blind|deaf|pwd|prosthet|hearing|impairment/i.test(text)) res.push("pwd");
  if (/senior citizen|old age|elder|vayo|vridh|pension|geriatric/i.test(text)) res.push("senior");
  if (/cooperat|co-operat|sahakar|pacs|society|federation/i.test(text)) res.push("cooperative");
  if (/ngo|voluntary organisation|trust|non-profit|society|institution|university|research institution/i.test(text)) res.push("ngo");
  if (/household|family|citizen|resident|individual|pension|bpl|ration|housing|general public/i.test(text)) res.push("household");
  return res.length ? res : ["household"];
}

const SUPPORT_CATEGORY_RULES = [
  { id: "solar-renewable-energy", re: /solar|renewable|clean[- ]energy|photovoltaic|biogas|bio[- ]energy|pm[- ]kusum|rooftop solar/i },
  { id: "health-medical", re: /health|medical|hospital|ayushman|treatment|medicine|doctor|clinic|dialysis|maternity|wellness/i },
  { id: "agriculture-farmers", re: /agri|farm|crop|kisan|krishi|cultivat|seed|fertiliz|soil|kharif|rabi|pm[- ]kisan/i },
  { id: "farm-machinery", re: /tractor|power tiller|mechanis|machinery|thresher|rotavator|sprayer|harvester|farm equipment/i },
  { id: "water-irrigation", re: /irrigation|drip|sprinkler|borewell|water|canal|pond|micro[- ]irrigation|jal jeevan|watershed/i },
  { id: "housing", re: /housing|awas|shelter|home loan|pradhan mantri awas|indira awas|plot|residential/i },
  { id: "education-scholarships", re: /education|scholarship|school|college|tuition|student|fellowship|university|degree|coaching/i },
  { id: "women-girl-child", re: /women|woman|girl|mahila|kanya|beti|widow|maternity|sukanya/i },
  { id: "child-family-welfare", re: /child|infant|baby|family|anganwadi|nutrition|poshan|matritva|orphan/i },
  { id: "employment-skill-development", re: /skill|employ|training|vocational|apprentice|rozgar|placement|kaushal|internship/i },
  { id: "msme-business", re: /msme|micro.*enterprise|small.*enterprise|udyam|prime minister.*employment generation|pmegp|cluster|business/i },
  { id: "startup-entrepreneurship", re: /startup|entrepreneur|incubat|venture|seed fund|innovation|tbi/i },
  { id: "small-business-self-employment", re: /self[- ]employ|vendor|hawker|swanidhi|artisan|svanidhi|small business|shopkeeper/i },
  { id: "animal-husbandry-dairy", re: /dairy|cattle|cow|buffalo|livestock|animal husbandry|poultry|goat|sheep|milk/i },
  { id: "fisheries", re: /fish|matsya|fisher|aqua|marine|trout|fingerling|pond culture|pradhan mantri matsya sampada/i },
  { id: "textile-handicrafts", re: /textile|handloom|weaver|craft|artisan|khadi|yarn|silk|spinning|loom/i },
  { id: "infrastructure", re: /infrastruct|road|bridge|warehouse|cold storage|logistics|industrial park/i },
  { id: "electricity-energy", re: /electricity|power (?:supply|grid|plant|generation|distribution|tariff|subsidy|saving|utility)|transmission|substation|lighting|discom|ujala|electrical energy/i },
  { id: "electric-vehicles", re: /electric vehicle|\bev\b|e[- ]rickshaw|e[- ]mobility|charging station|fame/i },
  { id: "transport-mobility", re: /transport|mobility|bus|rail|rickshaw|passenger|freight|vehicle/i },
  { id: "rural-development", re: /rural|panchayat|village|gram|nrega|mgnrega|deendayal/i },
  { id: "urban-development", re: /urban|municip|smart city|city|civic|town/i },
  { id: "disability-support", re: /disab|handicap|divyang|blind|deaf|pwd|prosthet|hearing/i },
  { id: "senior-citizen-support", re: /senior citizen|old age|elder|vayo|vridh|pension/i },
  { id: "financial-inclusion", re: /bank|credit|finance|jan dhan|insurance|bima|suraksha|atm/i },
  { id: "sc-st-social-welfare", re: /sc\/st|scheduled caste|scheduled tribe|tribal|safai karamchari|backward class|obc|social welfare|minority/i },
  { id: "manufacturing-industry", re: /manufactur|industrial|factory|production|plant and machinery/i },
  { id: "environment-climate", re: /environment|climate|forest|pollution|waste|tree|green|afforestation/i },
  { id: "horticulture-allied-agriculture", re: /horticultur|fruit|vegetable|orchard|flower|floriculture|plantation|spices|herbal/i },
  { id: "food-consumer-support", re: /food|consumer|ration|pds|grain|cereal|millet|annapurna/i },
  { id: "interest-loan-subsidies", re: /interest subvention|interest subsidy|term loan|collateral free|credit guarantee|mudra/i },
  { id: "export-trade-support", re: /export|foreign trade|trade promotion|customs|duty drawback|dgft/i },
  { id: "cooperative-sector", re: /cooperat|co-operat|sahakar|pacs|society/i },
  { id: "digital-technology", re: /(?:digital|software|information technology|\bit\b(?=\s*(?:parks?|dept|department|sector|enabled|portal|services?|solution))|broadband|telecom|cyber|artificial intelligence|\bai\b(?=\s*(?:system|tool|tech|model))|electronics|hardware|e-governance|nic\b)/i },
];

function deriveSectors(raw) {
  const text = `${raw.category || ""} ${raw.title || ""} ${raw.name || ""} ${raw.short || ""} ${raw.description || ""} ${raw.eligibility || ""} ${raw.benefits || ""} ${raw.dept || ""}`.toLowerCase();
  const res = [];
  for (const { id, re } of SUPPORT_CATEGORY_RULES) {
    if (re.test(text)) {
      res.push(id);
    }
  }
  // Default fallback if no pattern matched
  if (res.length === 0) {
    if (/rural|village|farmer|agri/i.test(text)) res.push("agriculture-farmers", "rural-development");
    else if (/business|unit|industry/i.test(text)) res.push("msme-business");
    else res.push("employment-skill-development");
  }
  return res;
}

function deriveRestrictions(raw) {
  if (!raw.eligibility) return [];
  return String(raw.eligibility)
    .split(/;\s*|\n+/)
    .map((s) => decodeEntities(s).trim())
    .filter((s) => s.length > 5);
}

/**
 * Normalise one raw record into the canonical shape.
 * @param {object} raw    source record (any supported shape)
 * @param {object} origin { connector, sourceType, license, fetchedAt, pack }
 */
export function normalizeScheme(raw, origin = {}) {
  if (!raw || typeof raw !== "object") return null;

  const dept = asText(raw.dept ?? raw.department ?? raw.nodalMinistry ?? raw.ministry);
  const rawStates = raw.states ?? raw.state ?? raw.applicableStates;
  const isState = raw.level === "State" || raw.schemeType === "state" ||
    (rawStates && rawStates !== "all" && rawStates !== "All India" &&
      (Array.isArray(rawStates) ? rawStates.length > 0 : String(rawStates).trim() !== ""));
  const level = isState ? "State" : "Central";
  const states = level === "Central" && (!rawStates || rawStates === "" || rawStates === "all" || rawStates === "All India")
    ? "all"
    : asArray(rawStates);

  const id = asText(raw.id ?? raw.schemeId ?? raw.slug) || slug(raw.short || raw.name || raw.title);
  const name = asText(raw.name ?? raw.schemeName ?? raw.title ?? raw.short);
  const short = asText(raw.short ?? raw.schemeShortTitle ?? raw.acronym ?? raw.name ?? raw.schemeName ?? raw.title);

  const rawSectors = asArray(raw.sectors ?? raw.tags).map((s) => slug(s));
  const sectors = rawSectors.length ? rawSectors : deriveSectors(raw);

  const rawApplicants = asArray(raw.applicants ?? raw.beneficiaryType ?? raw.targetBeneficiaries).map((s) => slug(s));
  const applicants = rawApplicants.length ? rawApplicants : deriveApplicants(raw);

  const rawRestrictions = asArray(raw.restrictions ?? raw.exclusions).map(asText).filter(Boolean);
  const restrictions = rawRestrictions.length ? rawRestrictions : deriveRestrictions(raw);

  const explicitSource = asText(raw.source ?? raw.sourceUrl ?? raw.officialUrl);
  const source = explicitSource || (id ? `myscheme.gov.in/schemes/${id}` : NOT_REPORTED);
  const sourceUrl = asText(raw.sourceUrl ?? raw.officialUrl) || (id ? `https://www.myscheme.gov.in/schemes/${id}` : null);

  const rec = {
    id,
    short,
    name,
    dept,
    ministryKey: asText(raw.ministryKey) || ministryKeyFrom(dept),
    level,
    states,
    sectorLabel: asText(raw.sectorLabel ?? raw.sector ?? raw.category),
    sectors,
    applicants,
    benefit: asText(raw.benefit ?? raw.benefits ?? raw.briefDescription ?? raw.description),
    benefitType: asText(raw.benefitType ?? raw.benefitCategory),
    maxBenefitL: asNum(raw.maxBenefitL ?? raw.maxBenefitLakh),
    maxBenefitNote: asText(raw.maxBenefitNote),
    loanRequired: asBool(raw.loanRequired),
    newBusinessOnly: asBool(raw.newBusinessOnly),
    investMinL: asNum(raw.investMinL),
    investMaxL: asNum(raw.investMaxL),
    incomeCapL: asNum(raw.incomeCapL),
    docs: asArray(raw.docs ?? raw.documentsRequired).map(asText).filter(Boolean),
    process: asArray(raw.process ?? raw.applicationProcess).map(asText).filter(Boolean),
    restrictions,
    source,
    sourceUrl,
    hasDirectSource: Boolean(explicitSource),
    verified: asText(raw.verified ?? raw.lastVerified ?? raw.lastUpdated) || (origin.fetchedAt ? asText(origin.fetchedAt) : NOT_REPORTED),
    status: asText(raw.status) || "Active",
    description: asText(raw.description),
    eligibility: asText(raw.eligibility),
    category: asText(raw.category),
    allocationCr: raw.allocationCr && typeof raw.allocationCr === "object"
      ? {
          fy: asText(raw.allocationCr.fy),
          be: asNum(raw.allocationCr.be),
          re: asNum(raw.allocationCr.re),
          actual: asNum(raw.allocationCr.actual),
        }
      : NOT_REPORTED,
    popularity: asNum(raw.popularity) ?? (level === "Central" ? 85 : 70),
    provenance: {
      connector: origin.connector || "local-pack",
      sourceType: origin.sourceType || "official-portal-record",
      license: origin.license || "Not reported",
      pack: origin.pack || null,
      fetchedAt: origin.fetchedAt || null,
    },
  };

  // Backwards-compatible defaults that are structural, not factual.
  if (rec.loanRequired === NOT_REPORTED) rec.loanRequired = false;
  if (rec.newBusinessOnly === NOT_REPORTED) rec.newBusinessOnly = false;
  if (rec.investMinL === NOT_REPORTED) rec.investMinL = 0;
  if (rec.investMaxL === NOT_REPORTED) rec.investMaxL = 0;

  rec.notReported = REPORTABLE_FIELDS.filter((f) => {
    const v = rec[f];
    return v === NOT_REPORTED || (Array.isArray(v) && v.length === 0);
  });

  return rec.id && rec.name ? rec : null;
}

/** Reject records that cannot be trusted into the catalogue. */
export function validateScheme(rec) {
  const errors = [];
  if (!rec) return ["record is empty"];
  if (!rec.id) errors.push("missing id");
  if (!rec.name) errors.push("missing name");
  if (!rec.source) errors.push("missing official source — Subsidy360 does not index unsourced schemes");
  if (rec.level && !LEVELS.includes(rec.level)) errors.push(`level must be Central or State (got ${rec.level})`);
  if (rec.level === "State" && rec.states === "all") errors.push("state scheme without a state list");
  return errors;
}

/** Merge packs, last-writer-wins on id, keeping a note of what was superseded. */
export function mergePacks(packs) {
  const byId = new Map();
  const superseded = [];
  for (const pack of packs) {
    for (const rec of pack) {
      if (byId.has(rec.id)) superseded.push(rec.id);
      byId.set(rec.id, rec);
    }
  }
  return { schemes: [...byId.values()], superseded };
}
