// lib/canon/vocab.ts
//
// Canonical vocabularies taken from the AIM-B5R studies (see studies.ts). These
// are names and fixed values only; nothing here computes a business result.
// Where a study left a value undefined (for example the amber hex), it stays
// null here rather than being invented. The register (register.ts) says which
// study each list comes from and whether it is locked.

// ---------------------------------------------------------------------------
// Namespaces. One acronym, several meanings: keep them apart in code and data.
// ---------------------------------------------------------------------------

/** What "EDO" can mean. Code and data contracts must use the full key. */
export const EDO_MEANINGS = [
  { key: "EDO.PATTERN", meaning: "Edo-derived visual and spatial pattern genome (cultural lineage, AIM-authored grammar)" },
  { key: "EDO.ROBOTICS", meaning: "Robot family and capability genome (EDO-M0, EDO-DX, ...)" },
  { key: "EDO.DECISION", meaning: "Decision protocol: EXECUTE / DEFER / ESCALATE / KILL" },
  { key: "WORK.ROUTING", meaning: "Work routing: execute / delegate / outsource. Named in full, never 'EDO'" },
] as const;

/** What "Triadic" can mean. Same three-part idea, different namespaces. */
export const TRIADIC_MEANINGS = [
  { key: "TRIADIC.FORM", roles: ["Structure", "Signal", "Adaptation"], note: "X1 / X2 / X3 design roles; geometry and environmental response" },
  { key: "TRIADIC.SYSTEMS", roles: ["Body", "Mind", "Habitat"], note: "Robotics: embodiment, intelligence, building interface" },
  { key: "DANCE8.TRIAD", roles: ["Signal", "Movement", "Environment"], note: "Entertainment translation only; never replaces TRIADIC.SYSTEMS" },
] as const;

// ---------------------------------------------------------------------------
// Triadic geometry seed (TRIADIC.FORM). The identity every transformation must trace back to.
// ---------------------------------------------------------------------------

export const TRIADIC_SEED = {
  members: 3,
  planSpacingDeg: 120,
  commonOrigin: true,
  topBendDeg: 90,
  terminalSegment: "straight vertical leg",
  referenceColors: ["black", "white", "brown"],
  excluded: ["handle", "fourth primary member", "severed junction"],
  /** Accent colours for information and music video; not obligatory material colours. */
  roleAccents: { Structure: "cyan", Signal: "gold", Adaptation: "magenta" },
} as const;

// ---------------------------------------------------------------------------
// EDO Pattern Genome (EDO.PATTERN). "The rules that generate the pattern are the identity."
// ---------------------------------------------------------------------------

export const EDO_GENES = [
  { id: "G1", name: "Recursion", rule: "One generation's output becomes the next generation's input" },
  { id: "G2", name: "Self-similarity", rule: "The same grammar works at pixel, tag, wall, facade and district scale" },
  { id: "G3", name: "Center + satellites", rule: "Primary and secondary centers joined by arteries: landmarks, hubs, route emphasis" },
  { id: "G4", name: "Autonomous cells", rule: "Local fields with their own rules inside one coherent family" },
  { id: "G5", name: "Interdependence", rule: "Networks, bridges, loops and service dependencies" },
  { id: "G6", name: "Boundary intelligence", rule: "Edges, zones, portals, hazard bands, access classes, wayfinding transitions" },
] as const;

export const EDO_FAMILIES = [
  { id: "EDO_PALACE_NODE", name: "Palace Node", code: "Radial hierarchy", use: "Primary entrances, landmarks, major UI states" },
  { id: "EDO_UZAMA_NETWORK", name: "Uzama Network", code: "Center + secondary centers", use: "Circulation, system topology, multi-node dashboards" },
  { id: "EDO_GUILD_MESH", name: "Guild Mesh", code: "Decentralized interdependence", use: "Robot/navigation surfaces, systems, operational maps" },
  { id: "EDO_EARTHWORK_BOUNDARY", name: "Earthwork Boundary", code: "Nested territories", use: "Thresholds, restricted/service zones, zoning and access" },
  { id: "EDO_RECURSIVE_TREE", name: "Recursive Tree", code: "Branching self-similarity", use: "Utilities, infrastructure, sensor networks" },
  { id: "EDO_BRAIDED_EXCHANGE", name: "Braided Exchange", code: "Intertwined flows", use: "Logistics, mobility, people/material/data flows" },
  { id: "EDO_CELLULAR_FIELD", name: "Cellular Field", code: "Autonomous adaptive cells", use: "Wall/facade textures, panels, responsive surfaces" },
  { id: "EDO_LIVING_FRACTAL", name: "Living Fractal", code: "Continuous recursion", use: "Animated/digital surfaces, media, live digital-twin states" },
] as const;

export type EdoFamilyId = (typeof EDO_FAMILIES)[number]["id"];

/** The three families the first renderer ships with (PropOps8 visual kernel). */
export const EDO_KERNEL_FIRST_FAMILIES: readonly EdoFamilyId[] = ["EDO_GUILD_MESH", "EDO_UZAMA_NETWORK", "EDO_EARTHWORK_BOUNDARY"];

export const EDO_SCALES = [
  { id: "S0", name: "Micro", meaning: "Engraving / pixel / perforation" },
  { id: "S1", name: "Component", meaning: "Tile / panel / tag" },
  { id: "S2", name: "Room", meaning: "Wall / floor / ceiling / portal" },
  { id: "S3", name: "Building", meaning: "Facade / circulation / courtyard" },
  { id: "S4", name: "Urban", meaning: "Parcel / block / district" },
] as const;

/** Visible-pattern density per expression level, as fractions of the surface. */
export const EDO_EXPRESSION_LEVELS = [
  { level: "SIGNAL", density: [0.01, 0.08], use: "Icons, state edges, route cues, robot tags, wayfinding, asset markers" },
  { level: "FIELD", density: [0.1, 0.3], use: "Dashboard panels, maps, report bands, walls, equipment housings" },
  { level: "CEREMONIAL", density: [0.35, 1.0], use: "Landmark moments only: hero screens, portals, covers" },
] as const;

/** Default for ordinary interface and architecture. Ceremonial moments may invert it. */
export const EDO_DEFAULT_SURFACE_MIX = { quiet: 0.8, pattern: 0.15, signal: 0.05 } as const;

export const EDO_LOCKED_GENES = ["recursion", "self_similarity", "node_hierarchy", "guild_autonomy", "interdependence", "boundary_logic"] as const;
export const EDO_VARIABLE_GENES = ["palette", "material", "density", "rotation", "branch_factor", "recursion_depth", "cell_size", "symmetry", "noise", "signal_color"] as const;

/** One surface, several readers. */
export const EDO_SURFACE_LAYERS = ["human", "robot", "camera", "ar", "digital_twin"] as const;

export const EDO_GENOME_STATUSES = ["prototype", "approved", "deprecated"] as const;

// ---------------------------------------------------------------------------
// Colour. Semantic state first, identity second.
// ---------------------------------------------------------------------------

/** AIM Intelligence OS v3.2 operational palette (canonical for PropOps8 diagnostic work). */
export const CANON_COLORS = {
  navy: "#1B243D",
  slate: "#5C6478",
  coolGray: "#E9EBEF",
  cyan: "#3DDCE8",
  magenta: "#E92AD6",
  magentaLight: "#C21FB0",
} as const;

export const CANON_COLOR_ROLES = {
  navy: "Ground",
  slate: "Neutral / inactive",
  coolGray: "Foreground rules and labels",
  cyan: "Growth / on-plan",
  magenta: "Exposure / loss",
  magentaLight: "Risk accent on light grounds",
} as const;

/**
 * Semantic state colours. An instrument's identity accent never overrides these.
 * Colour is a secondary signal: label, icon and geometry must say the same thing.
 * Amber and green have no canonical hex yet (open decision); they stay null.
 */
export const SEMANTIC_STATES = [
  { state: "focus", color: "cyan", hex: CANON_COLORS.cyan, meaning: "Focus, current route, selected, on-plan" },
  { state: "critical", color: "magenta", hex: CANON_COLORS.magenta, meaning: "Exposure, critical risk, high-priority alert, boundary emphasis" },
  { state: "maintenance", color: "amber", hex: null, meaning: "Maintenance, attention required, intervention needed" },
  { state: "verified", color: "green", hex: null, meaning: "Verified / complete" },
  { state: "unknown", color: "slate", hex: CANON_COLORS.slate, meaning: "Neutral, inactive, unknown, not yet observed" },
] as const;

/** How a pattern changes with state: structurally, not only in colour. */
export const PATTERN_STATE_RESPONSE = [
  { state: "focused", response: "Cyan edge, node or route activates" },
  { state: "high_confidence", response: "Complete, crisp, connected pattern" },
  { state: "uncertain", response: "Fragmented or visibly pending field, same family" },
  { state: "maintenance", response: "Amber branch or node emphasis" },
  { state: "critical", response: "Magenta/red signal plus stronger boundary, topology unchanged" },
  { state: "resolved", response: "Return to the neutral baseline field" },
] as const;

/** Per-node material triads (anchor / structure / emphasis). Not a 120-degree hue wheel. */
export const NODE_COLOR_TRIADS = [
  { node: "Origin", triad: ["black", "white", "brown"] },
  { node: "Edo Earth", triad: ["charcoal", "bronze", "terracotta"] },
  { node: "Eon Desert", triad: ["basalt", "sand", "clay"] },
  { node: "Lumen Alpine", triad: ["slate", "snow", "blue"] },
  { node: "Transect", triad: ["forest", "canvas", "copper"] },
  { node: "AIM OS", triad: ["dark", "cyan", "frost"] },
  { node: "Pulse8", triad: ["midnight", "magenta", "cyan"] },
  { node: "Stuttr Spies", triad: ["night", "violet", "gold"] },
] as const;

export const PRESENTATION_MODES = [
  { mode: "LOUD", use: "Establishing imagery, concept and cinematic scenes" },
  { mode: "QUIET", use: "Fact-centred engineering and data; restrained semantic colour" },
] as const;

// ---------------------------------------------------------------------------
// Evidence. Several axes; each answers a different question. Do not merge them.
// ---------------------------------------------------------------------------

export const EVIDENCE_AXES = {
  /** Is this property fact settled? (Phase 1 kit, dataset contract property_evidence.fact_state) */
  propertyFactState: ["verified", "provisional", "conflicting", "missing", "stale"],
  /** Outcome of an evidence gate. Missing blocking evidence is HOLD, never FAIL. */
  gateOutcome: ["PASS", "CONDITIONAL", "HOLD", "FAIL"],
  /** Decision protocol (EDO.DECISION). */
  decisionCall: ["EXECUTE", "DEFER", "ESCALATE", "KILL"],
  /** Property buy decision. */
  buyDecision: ["BUY", "CONDITIONAL", "NO_BUY"],
  /** What kind of knowledge a value is (design-engine objects). */
  knowledgeState: ["OBSERVED", "CALCULATED", "ASSUMED", "GENERATED", "VERIFIED"],
  /** Authority order for geometry and material claims in twins and views. */
  truthHierarchy: ["OBSERVED", "INFERRED", "VERIFIED", "REGULATED"],
  /** What a design or research claim may say. */
  proofTag: ["CONCEPTUAL", "SIMULATED", "EXPERIMENTALLY_TESTED", "INDEPENDENTLY_VALIDATED"],
  /** Is the number on screen real? */
  dataStatus: ["LIVE", "HISTORICAL", "SYNTHETIC", "MOCK", "ILLUSTRATIVE"],
  /** Asset registry classes; never mixed. */
  assetClass: ["PORTFOLIO_EVIDENCE", "OPERATIONAL_UI", "CONCEPT", "REFERENCE", "BRAND"],
  /** Professional maturity of a drawing. */
  drawingStatus: ["AI_CONCEPT", "ARCHITECT_REVIEWED", "PERMIT_SET", "AS_BUILT"],
} as const;

/** Every material assertion carries these (evidence envelope). */
export const EVIDENCE_ENVELOPE_FIELDS = [
  "source", "source_edition", "observed_at", "retrieved_at", "jurisdiction", "method", "confidence", "model_version", "reviewer",
] as const;

/** A consequential output must be able to answer all of these. */
export const DEFENSIBILITY_QUESTIONS = [
  "What data?", "From where?", "Which version?", "What rule?", "What was computed?", "What was inferred?",
  "What was unknown?", "Who acted?", "Who reviewed?", "What was delivered?",
] as const;

// ---------------------------------------------------------------------------
// Software architecture (PropOps8 and AIM-B5R).
// ---------------------------------------------------------------------------

/** Dependencies point one way: a lower layer never reads a higher one. */
export const ARCHITECTURE_LAYERS = [
  { n: 1, name: "Source / Input", holds: "Raw files, CSVs, forms, APIs, telemetry, user values, authoritative references" },
  { n: 2, name: "Contract + Validation", holds: "Schemas, units, enums, file-type detection, required fields, privacy class, source/version checks" },
  { n: 3, name: "Deterministic Domain Core", holds: "Calculations, state transitions, compliance mappings, underwriting, workflow rules, simulations" },
  { n: 4, name: "View Model / State", holds: "Known, unknown, verified, uncertain, risk, maintenance, selected, completed" },
  { n: 5, name: "UI + EDO Expression", holds: "Cards, maps, tables, reports, diagrams and pattern accents that show the established state" },
] as const;

export const SOFTWARE_SEQUENCE = ["SOURCE", "CLASSIFY", "NORMALIZE", "VALIDATE", "COMPUTE", "PRESENT", "VERIFY", "LOG", "CALIBRATE"] as const;

export const WORKFLOW_LOOP = ["Observe", "Classify", "Validate", "Plan", "Mutate", "Verify"] as const;

/** Revised build sequence (inserts the Phase 0D defensibility gate and the Phase 5 AIM-B5R gate). */
export const BUILD_PHASES = [
  { id: "0A", focus: "Housekeeping: clean branch, route/migration commits, env examples, credential rotation", gate: "Clean tree; new key live; session save/get passes" },
  { id: "0D", focus: "Defensibility: secret scanning, auth roles, data classes, source/version registry, incident runbook, vendor register, restore test", gate: "No tracked secrets; authorization negative tests pass; governance records exist" },
  { id: "1", focus: "Revenue path: calculators, shared audit math, Audit Review, awaited writes/sends", gate: "One synthetic intake travels Tally -> engine -> reviewer -> delivered PDF with status and evidence" },
  { id: "2", focus: "Recert on PropOps8: five income profiles, client-side fill, paid download, no tenant data in server logs", gate: "Five synthetic packets correct and timed against the manual baseline" },
  { id: "3", focus: "Visual kernel + admin: EDO renderer, semantic tokens, responsive shell, LET and Plate8 redesign", gate: "Pages render from typed data; mobile works; colour/pattern semantics accessible" },
  { id: "4", focus: "Plate8 / Dance8: keep deterministic engines; add UI, trace/media surfaces, verified playback", gate: "Fixture fingerprints match; monitoring semantics stable; media provenance resolved" },
  { id: "5", focus: "AIM-B5R gate: decide build/defer for map, underwriting, simulation and living-building depth", gate: "No speculative expansion without a decision-critical use case and evidence contract" },
] as const;

/** Security layers that sit below every UI. */
export const DEFENSIBILITY_STACK = [
  "Legal / policy authority", "Source + version registry", "Privacy + data classification", "Identity + authorization",
  "Deterministic business rules", "Evidence + decision trace", "Human approval gate", "Delivery / real-world verification",
  "Audit / retention / incident loop",
] as const;

export const PRIVACY_CLASSES = ["public", "internal", "confidential", "pii", "sensitive", "regulated"] as const;

/** Vendors and subprocessors the register must list. */
export const VENDOR_REGISTER_SEED = ["Supabase", "Stripe", "Tally", "Resend", "Netlify (hosting/CDN)", "Cloudflare", "AI services"] as const;

// ---------------------------------------------------------------------------
// AIM-B5R real-estate cycle.
// ---------------------------------------------------------------------------

export const B5R_LIFECYCLE = ["ASSESS", "INSTRUMENT", "MODEL", "BUY", "REHAB", "RENT", "RECALIBRATE", "REFINANCE", "REPEAT"] as const;

/** What every buy decision must state. */
export const B5R_DECISION_CONTRACT = [
  "Buy / conditional / no-buy",
  "Maximum supportable acquisition price",
  "Planned intervention",
  "P10/P50/P90 all-in basis",
  "Exposure duration",
  "Stabilized NOI distribution",
  "DSCR",
  "Refinance probability and amount",
  "Unrecovered equity (cash left in)",
  "Mandatory no-refinance downside",
  "Top risks",
  "Next highest-value diligence",
] as const;

/** Software gates for AIM-B5R depth (Intelligence OS v3.2). A date reached without its evidence gate is not permission to build. */
export const B5R_SOFTWARE_GATES = [
  { phase: 0, unlocks: "Single-property screen" },
  { phase: 1, unlocks: "Calibration, after 20 screens or the gate date" },
  { phase: 2, unlocks: "Offer-ready scope, after a qualifying property and lender review" },
  { phase: 3, unlocks: "Ownership ledger, at close" },
  { phase: 4, unlocks: "Refinancing, after seasoning and stable NOI" },
  { phase: 5, unlocks: "Portfolio view, when a second property is under contract" },
  { phase: 6, unlocks: "Variance bridge, only when closed loops exist" },
] as const;

/** Adaptive reuse first: the least intervention that meets the decision contract. */
export const INTERVENTION_LADDER = [
  "Digital backbone", "Sensors + metering", "Lighting / media retrofit", "Robot infrastructure", "Envelope improvements",
  "Unit reconfiguration", "ADU / expansion", "Structural intervention", "Complete redevelopment",
] as const;

export const DESIGN_STACK = [
  "Place", "Constraints", "Program", "Structural chassis / Kit of Parts", "Environmental", "Digital spatial",
  "Robot Building Interface", "Documentation", "Digital twin",
] as const;

export const DIGITAL_SURFACE_TIERS = [
  { tier: 0, tech: "Conventional surface", use: "Fail-safe architecture; normal state" },
  { tier: 1, tech: "Integrated lighting / LED edges", use: "Pathways, status, ambient modes" },
  { tier: 2, tech: "Projection / e-ink / low-power display", use: "Cabinet status, signage, art, temporary graphics" },
  { tier: 3, tech: "Architectural display", use: "Media walls, lobby, amenity and event zones" },
  { tier: 4, tech: "High-performance interactive display", use: "Selected immersive spaces where cost and upkeep are justified" },
] as const;

// ---------------------------------------------------------------------------
// Façade Intelligence System, FIS-Flat (façade study, canon since 1.7.0 by the
// owner, 2026-11-04). lib/b5r/facade builds on these names and values.
// ---------------------------------------------------------------------------

/** The governing rule for façade design (B5R-38). */
export const FIS_DESIGN_RULE = ["Program", "Constraints", "Performance", "Geometry", "Material", "Expression"] as const;

/** The twelve design drivers every façade cell can carry (B5R-38). */
export const FIS_DRIVERS = [
  "location_context", "view_outward", "view_inward", "daylight_lighting", "architecture", "wayfinding",
  "utilities", "space_function", "thermal_envelope", "history_identity", "maintenance", "budget_financing",
] as const;

/** Protected masks (B5R-39). */
export const FIS_MASK_KINDS = ["window", "egress", "utility", "historic", "maintenance_access"] as const;

/** The seven hard façade gates (B5R-40). FG, not G: G0-G6 are the dataset-contract gates. */
export const FIS_GATES = [
  { id: "FG1", name: "Fire / life safety", professional: true },
  { id: "FG2", name: "Structure", professional: true },
  { id: "FG3", name: "Envelope", professional: true },
  { id: "FG4", name: "Habitability", professional: false },
  { id: "FG5", name: "Regulatory / context", professional: false },
  { id: "FG6", name: "Operations", professional: false },
  { id: "FG7", name: "Capital", professional: false },
] as const;
export const FIS_GATE_STATES = ["PASS", "FAIL", "UNKNOWN", "NOT_APPLICABLE"] as const;

/** The flat-first module catalogue (B5R-41). */
export const FIS_MODULES = [
  { id: "F0", name: "Retain / repair", status: "available" },
  { id: "F1", name: "Flat finish / graphic", status: "available" },
  { id: "F2", name: "Flat opaque panel", status: "available" },
  { id: "F3", name: "Perforated planar screen", status: "available" },
  { id: "F4", name: "Wayfinding", status: "available" },
  { id: "F5", name: "Service access", status: "available" },
  { id: "F6", name: "Planar fins / folds", status: "pilot" },
  { id: "F7", name: "Specialized advanced", status: "disabled" },
] as const;

/** Default preference weights, applied only after the gates (B5R-43): the owner's Fresno set. */
export const FIS_WEIGHTS = [
  { id: "resident_comfort", label: "Resident comfort, views and privacy", weight: 25 },
  { id: "lifecycle_value", label: "Evidence-backed lifecycle value", weight: 20 },
  { id: "environmental", label: "Environmental / energy performance", weight: 25 },
  { id: "constructability", label: "Constructability and maintenance", weight: 15 },
  { id: "context", label: "Context, history and wayfinding", weight: 10 },
  { id: "adaptability", label: "Future adaptability", weight: 5 },
] as const;

// ---------------------------------------------------------------------------
// Infrastructure (California multifamily study).
// ---------------------------------------------------------------------------

export const INFRA_PRIORITY = ["Safety + compliance", "Passive durability", "Monitoring", "Automation"] as const;

export const INFRA_SYSTEMS = [
  "Walkability", "Local materials", "Water + soil", "Energy", "Human access", "Last-mile", "Wayfinding", "Lighting", "Mobility", "Ecology",
] as const;

export const INFRA_ENVIRONMENTS = ["DTLA / Pershing Square", "Kern / Fresno", "Crestline / Lumen Labs", "Twentynine Palms / Eon Labs"] as const;

export const INFRA_PHASES = [
  { phase: 0, name: "Assess + screen", gate: "Buy / conditional / no-buy on verified evidence" },
  { phase: 1, name: "Build the baseline", gate: "Financed scope, engineering review, credible stabilization" },
  { phase: 2, name: "Pilot at Eon / Lumen", gate: "Safety, metered performance, maintenance results" },
  { phase: 3, name: "Replicate in portfolio", gate: "Observed savings, adequate reserves, reproducibility" },
  { phase: 4, name: "Partner on public realm", gate: "Jurisdictional authority, funding, service agreement" },
  { phase: 5, name: "Research regional systems", gate: "External validation and research funding, not rental speculation" },
] as const;

// ---------------------------------------------------------------------------
// L.E.T. nodes and robots.
// ---------------------------------------------------------------------------

export const LET_NODES = [
  { letter: "L", name: "Lumen Labs", place: "Crestline", role: "Lab / spatial UI / prototyping; cold-climate research" },
  { letter: "E", name: "Eon Labs", place: "Twentynine Palms", role: "Test site / physical deployment; desert research" },
  { letter: "T", name: "Transect", place: "Kern + Fresno", role: "Mobile field / research node" },
] as const;

/** Agreed robot IDs (five-market study). Older names stay as aliases. */
export const ROBOT_IDS = [
  { id: "EDO-M0", mission: "RC-derived, low-speed indoor rover research prototype; first bounded bench track" },
  { id: "EDO-MI", mission: "Indoor wheeled mobility / package delivery on private, authorized routes" },
  { id: "EDO-MO", mission: "Outdoor campus/site delivery" },
  { id: "EDO-X", mission: "Tracked/terrain inspection and maintenance" },
  { id: "EDO-DI", mission: "Indoor protected microdrone inspection; separate flight safety case" },
  { id: "EDO-DX", mission: "Exterior supervised inspection/mapping drone" },
  { id: "EDO-I", mission: "Integrated building robot: rails, gantries, docks and service nodes (added 2026-10-18)" },
  { id: "EDO-MV", mission: "Mover: low shared base that docks under passive furniture modules and cargo bins and moves only unoccupied modules on authorized routes (added 2026-12-25)" },
  { id: "EDO-AE", mission: "Aero: exterior inspection drone with swappable RGB, thermal and mapping pods and a rooftop dock; exterior only (added 2026-12-25)" },
  { id: "EDO-OV", mission: "OVO: egg-bodied wheeled service robot with detachable arms, interchangeable end tools and three battery cartridges (added 2026-12-25)" },
] as const;

/** Older names that point at an agreed ID. */
export const ROBOT_ALIASES = [{ alias: "EDO-M", id: "EDO-MI" }] as const;

/** Research names from other studies, not agreed IDs (owner decision 2026-10-18). */
export const ROBOT_RESEARCH_CLASSES = [
  { id: "EDO-H", mission: "Home helper" },
  { id: "EDO-C", mission: "Facade / confined-surface crawler" },
  { id: "EDO-W", mission: "Water-surface inspection" },
  { id: "EDO-S", mission: "Submerged structures and piping" },
] as const;

// ---------------------------------------------------------------------------
// Plate8 suite.
// ---------------------------------------------------------------------------

export const PLATE8_INSTRUMENTS = [
  { id: "State8", identity: "Audio / rhythm / human signal" },
  { id: "Mate8", identity: "Strategy / analysis / position" },
  { id: "Skate8", identity: "Motion / autonomy / telemetry" },
  { id: "Plate8", identity: "Language / game constraint" },
  { id: "Slate8", identity: "Visual media / collections" },
  { id: "Late8", identity: "Information flow / dispatches" },
] as const;

/** Every instrument screen, in this order. */
export const PLATE8_SHELL = ["InstrumentHeader", "InstrumentStage", "PrimaryControls", "KeyMetrics", "SecondaryPanel", "Plate8Lens", "GlobalNav"] as const;

/** The one suite-level Claude entry point. */
export const PLATE8_LENS_INTENTS = ["Explain", "Explore", "Create", "Compare"] as const;

// ---------------------------------------------------------------------------
// Time, music and media (ChronoLayer, Dance8, State8, Stuttr).
// ---------------------------------------------------------------------------

/** Four clocks. They may share rendering code; they never share meaning. */
export const CLOCKS = [
  { id: "capture", basis: "Observed timestamp + timezone + sensor/camera source", use: "Inspections, drone and camera archives" },
  { id: "project", basis: "Milestones, scheduled/actual dates, phase status", use: "AIM-B5R scope, permit and rehab progress" },
  { id: "narrative", basis: "Episode/chapter position and fictional mission time", use: "State8 / STUTTR Spies" },
  { id: "musical", basis: "Sample, beat, bar, phrase, section, tempo", use: "Dance8 synchronization" },
] as const;

/** Reference sync grid for concept work: 120 BPM at 24 fps. */
export const SYNC_REFERENCE = { bpm: 120, fps: 24, beatsPerBar: 4 } as const;

/** Overlapping organisational scales of a music video (not fixed durations). */
export const MUSIC_SEGMENT_SCALES = ["onset", "beat", "bar", "phrase", "section", "scene", "chapter", "set"] as const;

/** Build the cheapest tier first. */
export const VIDEO_PRODUCTION_LADDER = [
  { tier: "budget_2d", implement: "Pre-rendered layers, procedural SVG/Canvas motifs, audio features, camera cuts, motion clip library" },
  { tier: "modular_3d", implement: "Reusable stages, rigged performers, authored camera paths, selective 3D effects" },
  { tier: "selective_ai", implement: "Short hero shots, transitions and background plates, reused between edits" },
] as const;

/** A creative taxonomy, not physical dimensions. */
export const DANCE8_TIERS = [
  { tier: "1D", control: "Line / pulse / amplitude" },
  { tier: "2D", control: "Pattern field / tile / grid" },
  { tier: "3D", control: "Geometry / spatial volume" },
  { tier: "4D", control: "3D + time / motion" },
  { tier: "5D", control: "Branching scenario / narrative" },
  { tier: "6D", control: "Multisensory coupling (audio, light, motion, camera)" },
  { tier: "7D", control: "World meaning / semantics" },
  { tier: "8D", control: "Adaptive orchestration of the tiers below" },
] as const;

/** Best stem-separation input first. A transcode never moves a file up this list. */
export const AUDIO_SOURCE_ORDER = [
  "Native Suno stems or original uncompressed WAV export",
  "Original M4A/AAC (when its encode is stronger)",
  "Original MP3 (a high-bitrate MP3 can beat a low-bitrate AAC)",
] as const;

export const STATE8_STUTTR_CATEGORIES = [
  "Missions + episodes", "Characters + voices", "Locations + vehicles/systems", "Sound cues + decision traces", "Timeline / evidence clips",
] as const;

// ---------------------------------------------------------------------------
// Kirtled (Dance8 harmony instrument).
// ---------------------------------------------------------------------------

/** The six triads of C major, diminished omitted by design. */
export const KIRTLED_C_MAJOR = [
  { chord: "Dm", numeral: "ii", notes: "DFA" },
  { chord: "F", numeral: "IV", notes: "FAC" },
  { chord: "Am", numeral: "vi", notes: "ACE" },
  { chord: "C", numeral: "I", notes: "CEG" },
  { chord: "Em", numeral: "iii", notes: "EGB" },
  { chord: "G", numeral: "V", notes: "GBD" },
] as const;

/**
 * Move vocabulary. A move word names navigation or harmonic intent; it never
 * names a drum. Song-following mode (built) uses RA, LA, KA and TI only.
 */
export const KIRTLED_MOVES = [
  { word: "DO", move: "STOMP", effect: "Stay on the current triangle and replay its chord", builtInSongFollowing: false },
  { word: "RA", move: "ROLL", effect: "Travel along connected triangles (melodic/harmonic run)", builtInSongFollowing: true },
  { word: "LA", move: "FLIP", effect: "Switch major/minor on the same root (G -> Gm is chromatic)", builtInSongFollowing: true },
  { word: "KA", move: "SPIN", effect: "Orbit a shared corner: around C, C -> Am -> F", builtInSongFollowing: true },
  { word: "TI", move: "JUMP", effect: "Change the selected key and triangle set; only TI changes key", builtInSongFollowing: true },
  // DASH names FREEZE (D8-09, decided 2026-10-20): a dash holds, as in notation.
  { word: "DASH", move: "FREEZE", effect: "Hold chord/pads and suppress drums until release", builtInSongFollowing: false },
] as const;

/**
 * Skaters play Kirtled in song-following mode (D8-16, decided by the owner
 * 2026-10-18): one trick per chord change, landing on it. Tricks follow the
 * master recording; they never make sound (that is performance mode, D8-08).
 */
export const KIRTLED_SKATE_TRICKS = [
  { cue: "RA", trick: "floor_carve", label: "Floor carve to the next triangle" },
  { cue: "LA", trick: "kickflip_sweep", label: "Kickflip sweep" },
  { cue: "KA", trick: "handplant_roll", label: "Handplant roll or a 180/360 spin" },
  { cue: "TI", trick: "ollie_leap", label: "Big ollie leap (key change; also a leap too far for the tempo)" },
  { cue: "HOLD", trick: "board_freeze", label: "Board-assisted freeze (the chord is held)" },
] as const;

/**
 * The owner's own filmed dance, read as Kirtled move words (D8-17, decided by
 * the owner 2026-10-19). Read only after the take is synced to the song's beat
 * grid (D8-02); the thresholds live in lib/dance8/moves/words.ts. A beat the
 * camera cannot read is unknown, never guessed.
 */
export const KIRTLED_BODY_MOVES = [
  { body: "stomp", detectedWhen: "One foot hits down hard on a beat", word: "DO", move: "STOMP" },
  { body: "travel", detectedWhen: "The hips move at least half a body-width within a bar", word: "RA", move: "ROLL" },
  { body: "drop_or_rise", detectedWhen: "The hips change level without travelling", word: "LA", move: "FLIP" },
  { body: "turn", detectedWhen: "The body turns 180 degrees or more within a bar", word: "KA", move: "SPIN" },
  { body: "jump", detectedWhen: "Both feet leave the floor", word: "TI", move: "JUMP" },
  { body: "freeze", detectedWhen: "Holding still for a beat or more", word: "FREEZE", move: "FREEZE" },
] as const;

/**
 * How the owner's dance styles the skaters (D8-18, decided by the owner
 * 2026-10-19). Which trick lands on which chord change stays D8-16; these
 * pick the version, the size, how many skaters and which way they carve.
 */
export const KIRTLED_SKATE_FROM_DANCE = [
  { from: "turn", sets: "KA version", rule: "Under 180 degrees a handplant roll, 180 to 359 a 180 spin, 360 or more a 360 spin" },
  { from: "jump", sets: "TI ollie size", rule: "Low, mid or high by the jump height; standard when there was no jump" },
  { from: "freeze", sets: "HOLD freeze pose", rule: "Low when the freeze is low or on the floor, high when standing" },
  { from: "energy", sets: "Skaters doing the trick", rule: "Solo, half the crew or the whole crew, by thirds of the energy" },
  { from: "travel", sets: "Carve direction between tricks", rule: "The way the dancer travelled since the last trick, or in place" },
] as const;

export const KIRTLED_RESERVED = [
  { word: "BU", move: "BEAT" }, { word: "MU", move: "WATER" }, { word: "SI", move: "LIGHT" }, { word: "VE", move: "SKY" },
] as const;

/** Percussion comes from the crossed side, at the crossing timestamp. */
export const KIRTLED_SIDE_CUES = { R: "kick", L: "hihat", P: "snare", jump: "crash" } as const;

/** The study's canonical six crossings: C -> Em -> G -> Gm -> G -> Em -> C. */
export const KIRTLED_CANONICAL_SEQUENCE = {
  chords: ["C", "Em", "G", "Gm", "G", "Em", "C"],
  words: ["RA", "RA", "LA", "LA", "RA", "RA"],
  cues: ["hihat", "kick", "snare", "snare", "kick", "hihat"],
} as const;

export const KIRTLED_MIDI_CHANNELS = { piano: 1, bass: 2, pads: 3, lead: 4, drums: 10, lightCues: 16 } as const;

/**
 * Performance-mode export (D8-09, decided by the owner 2026-10-20): one
 * standard multitrack MIDI file (SMF type 1) with five music tracks and a
 * separate light-cue track, on the D8-08 channels. Not four-track MIDI.
 */
export const KIRTLED_MIDI_EXPORT = {
  format: "smf_type_1",
  tracks: [
    { name: "Piano", channel: 1, kind: "music" }, { name: "Bass", channel: 2, kind: "music" }, { name: "Pads", channel: 3, kind: "music" },
    { name: "Lead", channel: 4, kind: "music" }, { name: "Drums", channel: 10, kind: "music" }, { name: "Light cues", channel: 16, kind: "light" },
  ],
} as const;

export const KIRTLED_WORDMARK = { K: "magenta", R: "magenta", L: "magenta", T: "gold", D: "teal", I: "white", E: "white" } as const;

/**
 * The one six-move table every Kirtled image, page and prompt draws from
 * (D8-20, decided by the owner 2026-11-10). It restates D8-06, D8-08, D8-16,
 * D8-17 and the vocab above in one place; tests/dance8/kirtledCanon.test.ts
 * checks every row against them. `sides` are the lattice sides a move
 * crosses; the drum is always the side's (KIRTLED_SIDE_CUES), never the word's.
 * The colour is the move's own letter in the wordmark: DO and DASH teal (a dot
 * and a dash, D8-09), RA, LA and KA magenta, TI gold.
 */
export const KIRTLED_MOVE_TABLE = [
  { word: "DO", move: "STOMP", floor: "Stay on the current triangle and replay its chord (performance mode, not built)", gesture: "Strike the lit triangle",
    dancer: "One foot hits down hard on a beat", skater: null, sides: [], drums: "none: no crossing", colour: "teal" },
  { word: "RA", move: "ROLL", floor: "Travel to a connected triangle", gesture: "Slide to the next triangle",
    dancer: "The hips move at least half a body-width within a bar", skater: "Floor carve to the next triangle", sides: ["R", "L"], drums: "kick across an R side, hi-hat across an L side", colour: "magenta" },
  { word: "LA", move: "FLIP", floor: "Switch major and minor on the same root", gesture: "Flip the triangle over its root-to-fifth edge",
    dancer: "The hips change level without travelling", skater: "Kickflip sweep", sides: ["P"], drums: "snare", colour: "magenta" },
  { word: "KA", move: "SPIN", floor: "Orbit a shared corner: around C, C -> Am -> F", gesture: "Circle one corner",
    dancer: "The body turns 180 degrees or more within a bar", skater: "Handplant roll or a 180/360 spin", sides: ["R", "L", "P"], drums: "kick, hi-hat and snare in turn around the corner", colour: "magenta" },
  { word: "TI", move: "JUMP", floor: "Change the key and triangle set; only TI changes key", gesture: "Jump to the same shape in the new key",
    dancer: "Both feet leave the floor", skater: "Big ollie leap (key change; also a leap too far for the tempo)", sides: ["jump"], drums: "crash", colour: "gold" },
  { word: "DASH", move: "FREEZE", floor: "Hold the chord and pads and mute the drums until release (performance mode, not built)", gesture: "Press and hold",
    dancer: "Holding still for a beat or more", skater: "Board-assisted freeze (the chord is held)", sides: [], drums: "muted", colour: "teal" },
] as const;

/**
 * The Kirtled instrument's three arms (D8-21, SPEC, CONCEPTUAL under TRI-06):
 * the R/P cycles of the 24 triads, eight to an arm, read from the hub out.
 * Neighbours along an arm alternate R and P; the two end triangles are P
 * neighbours too (each arm is a loop). tests/dance8/kirtledArms.test.ts
 * rebuilds them from the lattice.
 */
export const KIRTLED_ARMS = [
  { arm: "A", strip: ["C", "Am", "A", "F#m", "F#", "Ebm", "Eb", "Cm"], notes: ["C", "Db", "Eb", "E", "F#", "G", "A", "Bb"] },
  { arm: "B", strip: ["Db", "Bbm", "Bb", "Gm", "G", "Em", "E", "Dbm"], notes: ["Db", "D", "E", "F", "G", "Ab", "Bb", "B"] },
  { arm: "C", strip: ["D", "Bm", "B", "Abm", "Ab", "Fm", "F", "Dm"], notes: ["C", "D", "Eb", "F", "F#", "Ab", "A", "B"] },
] as const;

/**
 * The Kirtled trio (D8-22, decided by the owner 2026-11-10): three fictional
 * performer roles, low to high, each holding one corner of a triangle (A, C
 * and E on the Dance8 harmony map). Colours only, from the wordmark; the
 * TRIADIC.FORM role words are never attached to people (TRI-03).
 */
export const KIRTLED_TRIO = [
  { name: "EDO EDO BOY", role: "Lead rapper, rhythmic architect", origin: "Nigeria", voice: "Low register, deep and resonant; stutter attacks", corner: "low", mapNote: "A", colour: "teal" },
  { name: "NIKA NIKA", role: "Melodic counterpoint, precision rapper", origin: "Germany and Greece", voice: "Crystalline alto; rapid, precise triplets", corner: "middle", mapNote: "C", colour: "magenta" },
  { name: "IARA IARA", role: "Rhythmic hook leader, improvisational rapper", origin: "Brazil", voice: "Commanding mezzo; agile", corner: "top", mapNote: "E", colour: "gold" },
] as const;

/** Who plays the Kirtled instrument on camera (D8-24, decided by the owner 2026-11-17). */
export const KIRTLED_PLAYER = "EDO EDO BOY";

/** Expansions of AIM and EDO seen on concept boards; none is used (TRI-14). */
export const RETIRED_EXPANSIONS = [
  "Artificial-Intelligence-Mediated Evolutionary Design Optimization",
  "Adaptive Intelligent Music",
  "Equal Divisions of the Octave",
  "Artificial Intelligence Multifamily", // under AIM-B5R on the AIM-OCULAR board (AIMV-101), 2026-11-11
] as const;

// ---------------------------------------------------------------- DANCE8 ATLAS (D8-26 to D8-32, owner 2026-12-07)

/**
 * The five Kirtled words read as Atlas expressions (D8-27). Same words, same
 * move roles and wordmark colours as KIRTLED_MOVE_TABLE (D8-18); Atlas only
 * adds a meaning. DASH carries no Atlas meaning.
 */
export const ATLAS_EXPRESSIONS = [
  { word: "KA", verb: "Initiate", meaning: ["Courage", "Knowledge", "Connection"] },
  { word: "RA", verb: "Adapt", meaning: ["Resilience", "Reach", "Renewal"] },
  { word: "LA", verb: "Express", meaning: ["Light", "Life", "Liberation"] },
  { word: "TI", verb: "Transition", meaning: ["Time", "Transition", "Transformation"] },
  { word: "DO", verb: "Resolve", meaning: ["Dominion", "Discovery", "Divinity"] },
] as const;

/** IR: the recursive intelligence layer (D8-27). Not a sixth note, move or pitch. */
export const ATLAS_IR = {
  code: "IR",
  meaning: ["Reflect", "Integrate", "Regenerate"],
  role: "Evaluates the previous cycle and informs the next.",
  colour: "violet",
  isNote: false,
} as const;

export const ATLAS_SLOGANS = ["Five Notes. One World. Infinite Intelligence.", "Five expressions · one recursive intelligence"] as const;

export type AtlasLevel = "city" | "country";

/**
 * The 18 Atlas nodes (D8-26). Point = city centre, or the capital for a
 * country node, decimal degrees to 2 places. The identifier is geographic;
 * the expression word is a separate association, null until the owner sets
 * it from the map.
 */
export const ATLAS_NODES = [
  { id: "NG-BENIN-CITY", name: "Benin City", region: "Edo", country: "NG", level: "city", lat: 6.34, lon: 5.63, displayCode: "EDO", expression: "KA" },
  { id: "BJ-BENIN", name: "Republic of Benin", region: null, country: "BJ", level: "country", lat: 6.5, lon: 2.63, displayCode: "BJ", expression: "LA" },
  { id: "NG-LAGOS", name: "Lagos", region: "Lagos", country: "NG", level: "city", lat: 6.52, lon: 3.38, displayCode: null, expression: "DO" },
  { id: "US-LOS-ANGELES", name: "Los Angeles", region: "California", country: "US", level: "city", lat: 34.05, lon: -118.24, displayCode: null, expression: "LA" },
  { id: "DE-DORTMUND", name: "Dortmund", region: "North Rhine-Westphalia", country: "DE", level: "city", lat: 51.51, lon: 7.47, displayCode: null, expression: "DO" },
  { id: "NL-ROTTERDAM", name: "Rotterdam", region: "South Holland", country: "NL", level: "city", lat: 51.92, lon: 4.48, displayCode: null, expression: null },
  { id: "MX-TIJUANA", name: "Tijuana", region: "Baja California", country: "MX", level: "city", lat: 32.51, lon: -117.04, displayCode: null, expression: "TI" },
  { id: "MA-RABAT", name: "Rabat", region: null, country: "MA", level: "city", lat: 34.02, lon: -6.84, displayCode: null, expression: "RA" },
  { id: "IR-TEHRAN", name: "Tehran", region: null, country: "IR", level: "city", lat: 35.69, lon: 51.39, displayCode: null, expression: null },
  { id: "AF-KABUL", name: "Kabul", region: null, country: "AF", level: "city", lat: 34.56, lon: 69.21, displayCode: null, expression: "KA" },
  { id: "US-KANSAS-CITY", name: "Kansas City", region: "Kansas", country: "US", level: "city", lat: 39.11, lon: -94.63, displayCode: null, expression: "KA" },
  { id: "US-RALEIGH", name: "Raleigh", region: "North Carolina", country: "US", level: "city", lat: 35.78, lon: -78.64, displayCode: null, expression: "RA" },
  { id: "GB-LEEDS", name: "Leeds", region: "England", country: "GB", level: "city", lat: 53.8, lon: -1.55, displayCode: null, expression: null },
  { id: "NP-KATHMANDU", name: "Kathmandu", region: null, country: "NP", level: "city", lat: 27.72, lon: 85.32, displayCode: null, expression: "KA" },
  { id: "TL-TIMOR-LESTE", name: "Timor-Leste", region: null, country: "TL", level: "country", lat: -8.56, lon: 125.57, displayCode: null, expression: null },
  { id: "KI-KIRIBATI", name: "Kiribati", region: null, country: "KI", level: "country", lat: 1.33, lon: 172.98, displayCode: null, expression: null },
  { id: "CA-EDMONTON", name: "Edmonton", region: "Alberta", country: "CA", level: "city", lat: 53.55, lon: -113.49, displayCode: null, expression: null },
  { id: "QA-DOHA", name: "Doha", region: null, country: "QA", level: "city", lat: 25.29, lon: 51.53, displayCode: null, expression: "DO" },
] as const;

/** All 18 slots are named from the owner's map (7 Dec 2026). */
export const ATLAS_PENDING_SLOTS = 0;
export const ATLAS_NODE_TOTAL = 18;

/** Open questions, recorded rather than guessed (D8-26). */
export const ATLAS_OPEN = [
  "Edmonton, Rotterdam, Leeds, Tehran, Timor-Leste and Kiribati have no expression word: their map codes are not note words.",
  "Edmonton and Doha are in none of the six routes.",
] as const;

/** Composition routes (D8-28): three nodes each; Origin is the first test cell. */
export const ATLAS_ROUTES = [
  { id: "origin", name: "Origin", nodes: ["NG-BENIN-CITY", "BJ-BENIN", "NG-LAGOS"], explores: "Heritage and identity", edges: ["Heritage", "Exchange", "Innovation"] },
  { id: "liberation", name: "Liberation", nodes: ["NG-BENIN-CITY", "NG-LAGOS", "US-LOS-ANGELES"], explores: "Cultural transmission" },
  { id: "machine", name: "Machine", nodes: ["DE-DORTMUND", "NL-ROTTERDAM", "MX-TIJUANA"], explores: "Industrial and electronic sound" },
  { id: "resonance", name: "Resonance", nodes: ["MA-RABAT", "IR-TEHRAN", "AF-KABUL"], explores: "Modal melody and acoustic resonance" },
  { id: "rhythm", name: "Rhythm", nodes: ["US-KANSAS-CITY", "US-RALEIGH", "GB-LEEDS"], explores: "Improvisation and rhythmic evolution" },
  { id: "earth", name: "Earth", nodes: ["NP-KATHMANDU", "TL-TIMOR-LESTE", "KI-KIRIBATI"], explores: "Community, environment and movement" },
] as const;

/** Origin-triangle research functions (D8-28). */
export const ATLAS_ORIGIN_FUNCTIONS = {
  "NG-BENIN-CITY": "Edo language, historical heritage, artistic identity and cultural memory",
  "BJ-BENIN": "Cross-cultural exchange, distinct Beninese traditions and regional rhythmic research",
  "NG-LAGOS": "Contemporary African music, production technology, international distribution and creative fusion",
} as const;

export const ATLAS_MODES = [
  { mode: "I", name: "Explore", does: "Select a node; see its traditions, movement vocabulary, cultural information and Pure AI compositions." },
  { mode: "II", name: "Compose", does: "Connect three nodes into a composition brief with Kirtled-validated harmony and Dance8 choreography." },
  { mode: "III", name: "Perform", does: "Play a composition through the Kirtled surface, human, wireframe or simulated robotic dancers, using validated events only." },
] as const;

export const ATLAS_DIMENSIONS = [
  { n: 1, name: "Harmonic", covers: "Pitch, intervals, chords, tuning and resonance" },
  { n: 2, name: "Temporal", covers: "Tempo, rhythm, meter, phase and syncopation" },
  { n: 3, name: "Kinetic", covers: "Footwork, joint articulation, balance and momentum" },
  { n: 4, name: "Geometric", covers: "Angles, rotations, symmetry, trajectories and formations" },
  { n: 5, name: "Linguistic", covers: "Language, syllables, tonal speech and meaning" },
  { n: 6, name: "Cultural", covers: "Tradition, history, attribution and community context" },
  { n: 7, name: "Technological", covers: "Sensors, MIDI, AI, robotics and digital production" },
  { n: 8, name: "Environmental", covers: "Sound propagation, daylight, energy and environmental signals" },
] as const;

/** EDO The Legacy opening storyboard (D8-32): reference only, never replaces Siren or Kirtled designs. */
export const ATLAS_LEGACY_SCENES = [
  { scene: 1, from: 0, to: 5, title: "The planetary network", shows: "Earth from darkness; nodes light with the rhythm" },
  { scene: 2, from: 5, to: 10, title: "The origin", shows: "West Africa; Benin City, Benin and Lagos form the first triangle" },
  { scene: 3, from: 10, to: 15, title: "Atomic reduction", shows: "Connections dissolve into particles that become the three-arm Kirtled instrument" },
  { scene: 4, from: 15, to: 28, title: "Embodied intelligence", shows: "Siren on Kirtled; validated hand and foot contacts light single triangles" },
  { scene: 5, from: 28, to: 41, title: "Computational intelligence", shows: "The wireframe dancer shows the geometry and timing of the same performance" },
  { scene: 6, from: 41, to: 46, title: "Global regeneration", shows: "Validated signals return to the network; IR starts the next cycle" },
] as const;

/** The seven kinds of drift the canon tells apart (GOV-33). Each has its own remedy. */
export const DRIFT_TYPES = [
  { id: "context", what: "Earlier requirements are lost or outranked by newer, conflicting information" },
  { id: "goal", what: "An agent pursues a proxy objective instead of the real one" },
  { id: "data", what: "Real-world inputs differ from the data a model was built on" },
  { id: "concept", what: "The relationship between inputs and outcomes changes" },
  { id: "version", what: "Software, schemas, prompts or models change without synchronized updates" },
  { id: "perception", what: "A machine's estimate of its position or surroundings becomes inaccurate" },
  { id: "output_variability", what: "A generative model answers similar requests inconsistently" },
] as const;

/** The five protections against uncontrolled drift (GOV-34). */
export const ANTI_DRIFT_PROTECTIONS = [
  { id: "canonical_lock", prevents: "AI redefining approved concepts", how: "Version-controlled schemas and specifications" },
  { id: "state_validation", prevents: "Actions on invalid or incomplete information", how: "Typed state, freshness checks and stated uncertainty" },
  { id: "action_constraints", prevents: "An unauthorized operation", how: "Rules engine, capability permissions and approval gates" },
  { id: "regression_testing", prevents: "New changes breaking existing behaviour", how: "Fixed cases plus independent edge cases" },
  { id: "continuous_calibration", prevents: "Performance degrading unnoticed", how: "Outcome tracking, drift alerts and controlled updates" },
] as const;

/** Promotion gate order (GOV-35). */
export const PROMOTION_STEPS = [
  "Candidate", "Replay", "Compare", "Check hard constraints", "Human review", "Deploy", "Monitor", "Roll back",
] as const;

/** AIM-DIB v0.1 layers (GOV-36, name proposed), in the order a request passes through them. */
export const DIB_LAYERS = [
  "Canonical Registry", "AI Interpretation", "Deterministic Validation", "Execution Gate", "Evidence and Regression Testing",
] as const;

/** Hanwa founding documents (GOV-39). Proposed identifiers, none written. */
export const HIS_DOCUMENTS = [
  { id: "HIS-01", title: "Founding charter and charitable mission" },
  { id: "HIS-02", title: "Corporate governance and legal structure" },
  { id: "HIS-03", title: "Government funding eligibility registry" },
  { id: "HIS-04", title: "Distressed housing acquisition and underwriting framework" },
  { id: "HIS-05", title: "Resident dignity, privacy and welfare policy" },
  { id: "HIS-06", title: "AIM technology licensing and conflict-of-interest policy" },
  { id: "HIS-07", title: "Architectural rehabilitation and engineering standards" },
  { id: "HIS-08", title: "Partnership, pilot project and expansion roadmap" },
] as const;

/** Rehabilitation spending order (B5R-56). */
export const REHAB_PRIORITIES = [
  { id: "P0", what: "Immediate life safety and habitability" },
  { id: "P1", what: "Structural, plumbing, electrical and mechanical repairs" },
  { id: "P2", what: "Accessibility, sanitation, energy efficiency and security" },
  { id: "P3", what: "Durable interiors and operational intelligence" },
  { id: "P4", what: "Architectural expression and community amenities" },
  { id: "P5", what: "Experimental programmable environments" },
] as const;

/** Which demand wins when surfaces compete, first wins (B5R-57). */
export const SURFACE_PRIORITY = [
  "Life safety", "Resident control", "Building utility", "Navigation", "Environmental expression", "Entertainment",
] as const;
