/* Subsidy360 — shared taxonomy used by filters, the wizard and matching. */

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra",
  "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Other"
];

/* Step 3: Expanded 16 beneficiary profiles + Other */
export const APPLICANTS = [
  { id: "farmer", label: "Farmer", icon: "🌾", desc: "Individual farmers, cultivators, tenant farmers & agricultural landholders" },
  { id: "entrepreneur", label: "Entrepreneur / Startup", icon: "🚀", desc: "Early-stage founders, innovators, tech & commercial startups" },
  { id: "msme", label: "MSME / Business Owner", icon: "🏭", desc: "Micro, small & medium enterprises, factories, traders & service units" },
  { id: "household", label: "Household / Individual", icon: "🏠", desc: "Families, individuals & citizens seeking welfare, housing or relief" },
  { id: "student", label: "Student", icon: "🎓", desc: "School, college, university students, scholars & competitive exam aspirants" },
  { id: "women", label: "Women Entrepreneur", icon: "👩‍💼", desc: "Women-owned enterprises, female proprietors & aspiring women ventures" },
  { id: "shg", label: "Self-Help Group (SHG)", icon: "👥", desc: "Women SHGs, joint liability groups & community credit collectives" },
  { id: "fpo", label: "Farmer Producer Organisation (FPO)", icon: "🚜", desc: "FPOs, farmer producer companies & agricultural cluster groups" },
  { id: "dairy", label: "Livestock / Dairy Owner", icon: "🐄", desc: "Dairy farmers, cattle owners, goat/sheep rearers, poultry & piggeries" },
  { id: "fisher", label: "Fisher / Fish Farmer", icon: "🐟", desc: "Inland & marine fishers, aquaculture farmers & hatchery operators" },
  { id: "artisan", label: "Artisan / Skilled Worker", icon: "🧵", desc: "Handicraft artisans, handloom weavers, craftspersons & traditional trades" },
  { id: "worker", label: "Job Seeker / Worker", icon: "👷", desc: "Salaried staff, unorganised/daily-wage workers, gig workers & youth" },
  { id: "pwd", label: "Person with Disability", icon: "♿", desc: "Persons with benchmark disabilities (Divyangjan) & assistive programs" },
  { id: "senior", label: "Senior Citizen", icon: "🧓", desc: "Elderly citizens (60+ years), pension seekers & geriatric assistance" },
  { id: "cooperative", label: "Cooperative / Society", icon: "🤝", desc: "Cooperative societies, PACS, state cooperative federations & banks" },
  { id: "ngo", label: "NGO / Institution", icon: "🏛️", desc: "Non-profit trusts, voluntary organisations & educational institutions" },
  { id: "other", label: "Other / Specialized", icon: "✏️", desc: "Other specialized category or beneficiary profile" },
];

/* Step 4: 34 Support Categories with icons, descriptions and thematic groupings */
export const SUPPORT_CATEGORIES = [
  { id: "solar-renewable-energy", num: "01", icon: "☀️", group: "infra", label: "Solar & Renewable Energy", desc: "Solar rooftop, solar pumps, clean-energy transition & biogas projects" },
  { id: "health-medical", num: "02", icon: "🩺", group: "welfare", label: "Health & Medical", desc: "Ayushman insurance, critical illness treatment, maternal care & medical aid" },
  { id: "agriculture-farmers", num: "03", icon: "🌾", group: "agri", label: "Agriculture & Farmers", desc: "PM-Kisan, crop input subsidies, MSP, soil health & farmer income support" },
  { id: "farm-machinery", num: "04", icon: "🚜", group: "agri", label: "Farm Machinery", desc: "Tractors, rotavators, power tillers, drone spraying & custom hiring centres" },
  { id: "water-irrigation", num: "05", icon: "💧", group: "agri", label: "Water & Irrigation", desc: "Per Drop More Crop, drip & sprinkler irrigation, farm ponds & tube wells" },
  { id: "housing", num: "06", icon: "🏠", group: "welfare", label: "Housing", desc: "PM Awas Yojana (PMAY Urban/Gramin), home construction & interest subsidy" },
  { id: "education-scholarships", num: "07", icon: "🎓", group: "welfare", label: "Education & Scholarships", desc: "Pre/post-matric scholarships, fee reimbursement, fellowships & student loans" },
  { id: "women-girl-child", num: "08", icon: "👩", group: "welfare", label: "Women & Girl Child", desc: "Sukanya Samriddhi, maternity benefits, women safety & empowerment funds" },
  { id: "child-family-welfare", num: "09", icon: "👶", group: "welfare", label: "Child & Family Welfare", desc: "Poshan Abhiyaan, anganwadi nutrition, orphan welfare & family support" },
  { id: "employment-skill-development", num: "10", icon: "💼", group: "welfare", label: "Employment & Skill Development", desc: "PMKVY training, apprenticeship promotion, job placement & rozgar schemes" },
  { id: "msme-business", num: "11", icon: "🏭", group: "business", label: "MSME & Business", desc: "PMEGP, CGTMSE collateral-free loans, cluster development & ZED certification" },
  { id: "startup-entrepreneurship", num: "12", icon: "🚀", group: "business", label: "Startup & Entrepreneurship", desc: "Startup India seed fund, incubator support, patent fee rebates & angel tax relief" },
  { id: "small-business-self-employment", num: "13", icon: "🏪", group: "business", label: "Small Business & Self-Employment", desc: "PM SVANidhi street vendors, Mudra loans (Shishu, Kishore, Tarun) & shopkeepers" },
  { id: "animal-husbandry-dairy", num: "14", icon: "🐄", group: "agri", label: "Animal Husbandry & Dairy", desc: "Dairy infrastructure, cattle breed improvement, poultry, goatery & fodder" },
  { id: "fisheries", num: "15", icon: "🐟", group: "agri", label: "Fisheries", desc: "PM Matsya Sampada Yojana, fish ponds, boats, biofloc & aquaculture units" },
  { id: "textile-handicrafts", num: "16", icon: "🧵", group: "business", label: "Textile & Handicrafts", desc: "Weaver mudra, powerloom upgradation, silk board assistance & artisan toolkits" },
  { id: "infrastructure", num: "17", icon: "🏗️", group: "infra", label: "Infrastructure", desc: "Agri infra fund (AIF), cold storages, warehouses, pack houses & logistics" },
  { id: "electricity-energy", num: "18", icon: "⚡", group: "infra", label: "Electricity & Energy", desc: "Agricultural power subsidies, tariff relief, LED lighting & grid modernisation" },
  { id: "electric-vehicles", num: "19", icon: "🚗", group: "infra", label: "Electric Vehicles", desc: "FAME incentives, EV charging station grants, e-rickshaw & 2-wheeler subsidies" },
  { id: "transport-mobility", num: "20", icon: "🚌", group: "infra", label: "Transport & Mobility", desc: "Commercial vehicle loans, passenger transport assistance & transport fleet support" },
  { id: "rural-development", num: "21", icon: "🏡", group: "agri", label: "Rural Development", desc: "MGNREGA, Deendayal Antyodaya NRLM, village infrastructure & rural livelihoods" },
  { id: "urban-development", num: "22", icon: "🏙️", group: "infra", label: "Urban Development", desc: "Smart Cities, municipal sanitation, AMRUT urban rejuvenation & civic grants" },
  { id: "disability-support", num: "23", icon: "♿", group: "welfare", label: "Disability Support", desc: "ADIP assistive devices, Divyangjan pensions, motorised tricycles & barrier-free access" },
  { id: "senior-citizen-support", num: "24", icon: "🧓", group: "welfare", label: "Senior Citizen Support", desc: "IGNOAPS old age pensions, Rashtriya Vayoshri Yojana & geriatric healthcare" },
  { id: "financial-inclusion", num: "25", icon: "🏦", group: "business", label: "Financial Inclusion", desc: "PM Jan Dhan, PM Jeevan Jyoti Bima, PM Suraksha Bima & Atal Pension Yojana" },
  { id: "sc-st-social-welfare", num: "26", icon: "🛡️", group: "welfare", label: "SC/ST & Social Welfare", desc: "Stand-Up India, NSFDC/NSTFDC concessional finance & special central assistance" },
  { id: "manufacturing-industry", num: "27", icon: "⚙️", group: "business", label: "Manufacturing & Industry", desc: "Production Linked Incentives (PLI), capital investment subsidies & industrial parks" },
  { id: "environment-climate", num: "28", icon: "🌿", group: "infra", label: "Environment & Climate", desc: "Pollution control subsidies, afforestation, waste recycling & green hydrogen" },
  { id: "horticulture-allied-agriculture", num: "29", icon: "🍎", group: "agri", label: "Horticulture & Allied Agriculture", desc: "MIDH scheme, polyhouses, fruit orchards, spices, floriculture & honey mission" },
  { id: "food-consumer-support", num: "30", icon: "🍲", group: "welfare", label: "Food & Consumer Support", desc: "NFSA free ration, Antyodaya Anna Yojana, fortified food grains & consumer rights" },
  { id: "interest-loan-subsidies", num: "31", icon: "📉", group: "business", label: "Interest/Loan Subsidies", desc: "Interest subvention on crop/term loans, credit guarantee & margin money grants" },
  { id: "export-trade-support", num: "32", icon: "🌐", group: "business", label: "Export & Trade Support", desc: "Market Access Initiative (MAI), RoDTEP duty drawback, ECGC export cover" },
  { id: "cooperative-sector", num: "33", icon: "🤝", group: "agri", label: "Cooperative Sector", desc: "Computerisation of PACS, cooperative cold storage & NCDC development loans" },
  { id: "digital-technology", num: "34", icon: "💻", group: "infra", label: "Digital & Technology", desc: "Semiconductor mission, IT hardware incentives, BharatNet & software parks" },
];

export const SUPPORT_CATEGORY_GROUPS = [
  { id: "all", label: "All Categories (34)" },
  { id: "agri", label: "🌾 Agriculture, Dairy & Rural" },
  { id: "business", label: "🏭 Business, MSME & Startups" },
  { id: "welfare", label: "🛡️ Welfare, Health & Education" },
  { id: "infra", label: "⚡ Energy, Tech & Infrastructure" },
];

export const SECTORS = SUPPORT_CATEGORIES;

/* Step 5: Household Annual Income (Separated from Business Turnover) */
export const INCOME_BANDS = [
  { id: "u1", label: "Below ₹1 lakh / yr", sub: "BPL, Antyodaya & EWS priority tier", capVal: 1 },
  { id: "u3", label: "₹1 lakh – ₹3 lakh / yr", sub: "Lower Income Group (LIG)", capVal: 3 },
  { id: "u8", label: "₹3 lakh – ₹8 lakh / yr", sub: "Middle Income (OBC/EWS creamy layer ceiling)", capVal: 8 },
  { id: "u18", label: "₹8 lakh – ₹18 lakh / yr", sub: "Upper Middle Income Group", capVal: 18 },
  { id: "a18", label: "Above ₹18 lakh / yr", sub: "Higher Income Group", capVal: 999 },
  { id: "unknown", label: "Not sure / Can't estimate", sub: "Evaluate open-eligibility schemes", capVal: null },
  { id: "na", label: "Prefer not to disclose", sub: "Skip income-capped schemes", capVal: null },
];

/* Step 5: Business Annual Turnover */
export const TURNOVER_BANDS = [
  { id: "none", label: "No business turnover / Pre-revenue", sub: "Idea stage, students, relief or first-time setup" },
  { id: "u5", label: "Below ₹5 lakh / yr", sub: "Micro vendor, artisan or nano-enterprise" },
  { id: "u40", label: "₹5 lakh – ₹40 lakh / yr", sub: "Within GST registration exemption limit" },
  { id: "u150", label: "₹40 lakh – ₹1.5 crore / yr", sub: "Micro Enterprise statutory turnover range" },
  { id: "u500", label: "₹1.5 crore – ₹5 crore / yr", sub: "Micro Enterprise ceiling (statutory MSME definition)" },
  { id: "u5000", label: "₹5 crore – ₹50 crore / yr", sub: "Small Enterprise range (statutory MSME definition)" },
  { id: "a5000", label: "Above ₹50 crore / yr", sub: "Medium / Large enterprise tier" },
  { id: "unknown", label: "Not sure / Pre-commercial", sub: "Will evaluate without turnover limit" },
];

/* Step 6: Planned Project / Investment Cost */
export const INVEST_BANDS = [
  { id: 0, label: "No investment / Relief only", v: 0, sub: "Direct welfare, DBT, pensions, health assistance or relief" },
  { id: 1, label: "Below ₹5 lakh", v: 4, sub: "Micro machinery, small vendor toolkits or small livestock units" },
  { id: 2, label: "₹5–25 lakh", v: 15, sub: "Standard PMEGP service unit, solar rooftop, tractor or dairy unit" },
  { id: 3, label: "₹25 lakh – ₹1 crore", v: 60, sub: "Manufacturing setup, polyhouse, cold room or processing plant" },
  { id: 4, label: "Above ₹1 crore", v: 250, sub: "Large industrial expansion, commercial warehouse or PLI project" },
  { id: -1, label: "Not decided yet", v: null, sub: "Explore all eligible project sizes" },
];

/* Step 7: Activity Type / Stage */
export const ACTIVITY_STAGES = [
  { id: "new", label: "New / First-time", desc: "Setting up a brand-new business, venture or first-time farming activity" },
  { id: "existing", label: "Existing / Expansion", desc: "Expanding operational capacity, adding lines or scaling output" },
  { id: "modernisation", label: "Modernisation / Upgradation", desc: "Adopting cleaner tech, automation, quality certification (e.g. ZED) or green energy" },
  { id: "replacement", label: "Replacement of existing equipment", desc: "Replacing aged machinery, tractors, solar pumps or toolkits" },
  { id: "diversification", label: "Diversification into a new activity", desc: "Adding new agricultural crops, agro-processing or new service verticals" },
  { id: "na", label: "Not applicable", desc: "General citizen, student or non-business welfare" },
];

/* Step 8: Bank Loan Plan */
export const LOAN_OPTIONS = [
  { id: "plan_loan", label: "Yes, planning to take a bank loan", desc: "Qualifies for credit-linked subsidies, interest subvention & margin money" },
  { id: "taken_loan", label: "Already taken a bank loan", desc: "Eligible for back-ended interest subsidy, restructuring & rebate" },
  { id: "own_funds", label: "No, I will use my own funds", desc: "Eligible for direct capital subsidies, DBT, grants & non-credit assistance" },
  { id: "unknown", label: "Not sure yet", desc: "Evaluate both credit-linked and direct grant possibilities" },
];

/* Location Classification */
export const AREA_TYPES = [
  { id: "rural", label: "Rural", desc: "Gram Panchayat, village or rural cluster" },
  { id: "semi_urban", label: "Semi-Urban / Peri-Urban", desc: "Town periphery, block HQ or developing semi-urban centre" },
  { id: "urban", label: "Urban / Metropolitan", desc: "Municipal Corporation, district town or metro area" },
  { id: "any", label: "Not specified / Any", desc: "No specific geographic area restriction" },
];

/* Conditional Questions Options (Step 9) */
export const CONDITIONAL_OPTIONS = {
  agriculture: {
    landholding: [
      { id: "marginal", label: "Marginal Farmer (Below 1 hectare / 2.5 acres)" },
      { id: "small", label: "Small Farmer (1–2 hectares / 2.5–5 acres)" },
      { id: "medium", label: "Medium Farmer (2–10 hectares)" },
      { id: "large", label: "Large Farmer (Above 10 hectares)" },
      { id: "landless", label: "Landless / Tenant Farmer / Sharecropper" },
      { id: "unknown", label: "Not sure / Not applicable" },
    ],
    farmingType: [
      { id: "crops", label: "Field Crop Cultivation (Paddy, Wheat, Pulses, etc.)" },
      { id: "organic", label: "Organic & Natural Farming (Pesticide-free)" },
      { id: "horticulture", label: "Horticulture (Fruits, Vegetables, Floriculture)" },
      { id: "mixed", label: "Mixed Farming & Allied Activities" },
      { id: "na", label: "Not applicable" },
    ],
    irrigation: [
      { id: "drip_sprinkler", label: "Micro-irrigation (Drip / Sprinkler installed)" },
      { id: "borewell_well", label: "Borewell / Open Well" },
      { id: "canal_river", label: "Canal / River lift system" },
      { id: "rainfed", label: "Rainfed (No assured irrigation)" },
      { id: "na", label: "Not applicable" },
    ],
    landOwnership: [
      { id: "owned", label: "Self-owned land (Clear land title / 7/12 extract)" },
      { id: "leased", label: "Leased / Rented agricultural land" },
      { id: "sharecropper", label: "Sharecropper / Tenant cultivator" },
      { id: "forest_patta", label: "Forest Rights Act (FRA) Patta holder" },
      { id: "na", label: "Not applicable" },
    ],
    agriNeed: [
      { id: "machinery", label: "Farm Machinery & Custom Hiring (Tractor, Harvester, etc.)" },
      { id: "irrigation_kit", label: "Micro-irrigation / Solar Pump (PM-KUSUM)" },
      { id: "credit_kcc", label: "Kisan Credit Card (KCC) working capital" },
      { id: "storage_polyhouse", label: "Polyhouse, Cold Storage or Packhouse" },
      { id: "crop_insurance", label: "Crop Insurance & Disaster Relief" },
      { id: "seeds_fertilizer", label: "Subsidised Seeds, Fertilizers & Soil Nutrients" },
    ],
  },
  msme: {
    sector: [
      { id: "manufacturing", label: "Manufacturing / Production" },
      { id: "service", label: "Services / IT / Consultancy / Logistics" },
      { id: "trading", label: "Retail / Wholesale Trading" },
      { id: "agro_processing", label: "Food & Agro-Processing (PMFME)" },
    ],
    entityType: [
      { id: "proprietorship", label: "Sole Proprietorship" },
      { id: "partnership", label: "Partnership Firm" },
      { id: "llp_pvt", label: "LLP / Private Limited Company" },
      { id: "cooperative_trust", label: "Cooperative Society / Trust" },
      { id: "unregistered", label: "Unregistered / Individual enterprise" },
    ],
    udyamStatus: [
      { id: "registered", label: "Yes, Udyam Registration number available" },
      { id: "in_process", label: "In process / Applying soon" },
      { id: "not_registered", label: "Not registered yet" },
      { id: "na", label: "Not applicable" },
    ],
    establishmentStatus: [
      { id: "idea", label: "Idea / Proposal stage (Pre-incorporation)" },
      { id: "inception", label: "Early stage (0–12 months in operation)" },
      { id: "established", label: "Established (Operating for over 1 year)" },
    ],
    msmeClass: [
      { id: "micro", label: "Micro (Investment ≤ ₹1 Cr, Turnover ≤ ₹5 Cr)" },
      { id: "small", label: "Small (Investment ≤ ₹10 Cr, Turnover ≤ ₹50 Cr)" },
      { id: "medium", label: "Medium (Investment ≤ ₹50 Cr, Turnover ≤ ₹250 Cr)" },
      { id: "unclassified", label: "Not classified yet" },
    ],
  },
  student: {
    educationLevel: [
      { id: "school", label: "Primary / Secondary School (Classes 1–10)" },
      { id: "higher_sec", label: "Higher Secondary (11th & 12th standard)" },
      { id: "undergraduate", label: "Undergraduate Degree (BA, BSc, BCom, BTech, etc.)" },
      { id: "postgraduate", label: "Postgraduate Degree (MA, MSc, MTech, MBA, etc.)" },
      { id: "phd_doctoral", label: "M.Phil / Ph.D. / Postdoctoral Fellowship" },
      { id: "vocational", label: "ITI / Polytechnic / Vocational Diploma" },
    ],
    courseType: [
      { id: "general", label: "General Arts / Science / Commerce" },
      { id: "professional_eng", label: "Engineering / Technology / Architecture" },
      { id: "medical_health", label: "Medical / Dental / Nursing / Pharmacy" },
      { id: "law_management", label: "Management / Law / CA" },
      { id: "research", label: "Pure Science & Social Science Research" },
    ],
    institutionType: [
      { id: "govt", label: "Central / State Government Institution" },
      { id: "govt_aided", label: "Government-Aided Private Institution" },
      { id: "private", label: "Private Recognised / Accredited College" },
      { id: "overseas", label: "Overseas / International University" },
    ],
    academicYear: [
      { id: "first_year", label: "1st Year / Fresh Admission" },
      { id: "intermediate", label: "Intermediate Year (2nd / 3rd Year)" },
      { id: "final_year", label: "Final Year / Graduating" },
      { id: "aspirant", label: "Aspirant / Preparing for Entrance Exams" },
    ],
  },
  household: {
    ageGroup: [
      { id: "u18", label: "Below 18 years (Minor / Dependent child)" },
      { id: "18_35", label: "18–35 years (Youth)" },
      { id: "36_59", label: "36–59 years (Adult)" },
      { id: "60_plus", label: "60+ years (Senior Citizen)" },
    ],
    employmentStatus: [
      { id: "salaried", label: "Salaried (Government / Private formal sector)" },
      { id: "unorganised", label: "Unorganised / Daily Wage / Construction / Domestic worker" },
      { id: "self_employed", label: "Self-employed / Hawkers / Small service provider" },
      { id: "homemaker", label: "Homemaker / Non-earning member" },
      { id: "unemployed", label: "Unemployed seeking work" },
    ],
    specificNeed: [
      { id: "housing", label: "Affordable Housing / Home construction (PMAY)" },
      { id: "health", label: "Free Hospitalisation & Medical Insurance (PM-JAY)" },
      { id: "pension", label: "Social Security & Old Age / Widow / Disability Pension" },
      { id: "ration", label: "Subsidised Food Grains / Ration card assistance" },
      { id: "family_welfare", label: "Maternity benefit or girl child protection" },
    ],
  },
  women: {
    ownershipStake: [
      { id: "sole_100", label: "100% Women-Owned Proprietorship" },
      { id: "majority_51", label: "Majority Stake (At least 51% female shareholding)" },
      { id: "equal_partner", label: "Equal Co-Founder / Partner" },
      { id: "planning", label: "Aspiring Female Founder (Planning new venture)" },
    ],
    registrationStatus: [
      { id: "registered", label: "Formally Registered (Udyam / Company / GST)" },
      { id: "in_process", label: "Registration in progress" },
      { id: "unregistered", label: "Home-based or Unregistered venture" },
    ],
  },
  pwd: {
    disabilityPercent: [
      { id: "benchmark_40", label: "Benchmark Disability (40% or more, UDID card held)" },
      { id: "udid_applied", label: "Disability Certificate / UDID applied for" },
      { id: "less_40", label: "Less than 40% disability" },
      { id: "not_certified", label: "Not formally certified yet" },
    ],
  },
};

/* Step 10: Special Categories & Demographics (Optional) */
export const DEMOGRAPHICS_OPTIONS = {
  socialCategory: [
    { id: "general", label: "General", desc: "Open competition tier" },
    { id: "ews", label: "Economically Weaker Section (EWS)", desc: "Below ₹8L family income without SC/ST/OBC reservation" },
    { id: "obc", label: "Other Backward Classes (OBC - Non-Creamy Layer)", desc: "Eligible for Central/State OBC reservations & subsidies" },
    { id: "sc", label: "Scheduled Caste (SC)", desc: "Highest subsidy slabs in PMEGP, Stand-Up India, Venture Capital Fund" },
    { id: "st", label: "Scheduled Tribe (ST)", desc: "Special Central Assistance, highest subsidy brackets & tribal funds" },
    { id: "minority", label: "Religious Minority (Muslim, Christian, Sikh, Buddhist, Jain, Parsi)", desc: "NMDFC schemes & Begum Hazrat Mahal scholarships" },
    { id: "prefer_not_to_say", label: "Prefer not to disclose", desc: "Standard general evaluation" },
  ],
  gender: [
    { id: "female", label: "Female", desc: "Special 10%–15% enhanced subsidy rate in PMEGP, Stand-Up India, Mudra" },
    { id: "male", label: "Male", desc: "Standard general provisions" },
    { id: "transgender", label: "Transgender / Non-binary", desc: "SMILE scheme & inclusive livelihood programs" },
    { id: "prefer_not_to_say", label: "Prefer not to disclose", desc: "Neutral matching" },
  ],
};
