// lib/canon/studies.ts
//
// The twenty AIM-B5R session studies the owner uploaded on 18 Oct 2026, plus
// the Façade Intelligence System study uploaded on 4 Nov 2026 and made canon
// by the owner that day (1.7.0), and the Context & Dignity Engine study of
// 6 Nov 2026 (1.8.0, its entries proposed), as source documents for the canon register. `fileKey` is the first eight
// characters of the uploaded file name, so a study can be traced back to its
// PDF. Page counts are the PDFs' own; register entries cite pages inside them.
//
// Every study describes itself as a session synthesis: concept and proposal
// unless it says otherwise. The register decides what is locked.

export interface Study {
  id: StudyId;
  fileKey: string;
  title: string;
  /** When the conversation happened (as stated in the study). */
  discussed: string;
  /** When the study PDF was compiled. */
  compiled: string;
  pages: number;
  /** The study's own status line, quoted or closely paraphrased. */
  selfStatus: string;
}

export type StudyId =
  | "suno-stems"
  | "rosslyn-eon-lumen"
  | "edo-surface"
  | "triadic-pavilion"
  | "mural-transit"
  | "bloomwing"
  | "system-architecture"
  | "propops8-reliability"
  | "let-homes-threads"
  | "kern-fresno-phase1"
  | "chronolayer"
  | "design-engine"
  | "fast-slow-portfolio"
  | "five-market-vault"
  | "sears-la"
  | "plate8-suite"
  | "ca-infrastructure"
  | "robotic-ecology"
  | "triadic-dance8"
  | "kirtled"
  | "facade-fis"
  | "context-dignity"
  | "dance8-atlas"
  | "kirtled-player"
  | "ai-drift"
  | "programmable-habitat"
  | "structural-genome"
  | "hanwa-strategy";

export const STUDIES: readonly Study[] = [
  { id: "suno-stems", fileKey: "1f816758", title: "Suno Stems, Stuttr, State8 and Dance8 Integration", discussed: "2026-10-17", compiled: "2026-10-17", pages: 5, selfStatus: "Design / workflow summary; no verified cost, performance, regulatory or implementation claims" },
  { id: "rosslyn-eon-lumen", fileKey: "246c5b4f", title: "Rosslyn Adaptive Reuse, Robotic Ecology, EON + LUMEN Labs", discussed: "2026-10-17", compiled: "2026-10-17", pages: 13, selfStatus: "Concept / research record; no engineering sign-off" },
  { id: "edo-surface", fileKey: "4f9dfb28", title: "EDO Genome, Intelligent Surface System & Applications", discussed: "2026-10", compiled: "2026-10-17", pages: 13, selfStatus: "Session-derived design-development outputs" },
  { id: "triadic-pavilion", fileKey: "50549a6f", title: "Triadic Geometry, EDO Genome and Adaptive Pavilion", discussed: "2026-10-09", compiled: "2026-10-17", pages: 12, selfStatus: "Concept study; not for construction" },
  { id: "mural-transit", fileKey: "5996497e", title: "Adaptive Reuse, EDO-Triadic Urbanism, Stuttr Murals & Walkable Transit", discussed: "2026-10-17", compiled: "2026-10-17", pages: 10, selfStatus: "Concept study; not a survey, permit set or performance validation" },
  { id: "bloomwing", fileKey: "5e70b0a2", title: "Eon Labs BloomWing: Autonomous Mobility and Engineering Feasibility", discussed: "2026-10-17", compiled: "2026-10-17", pages: 16, selfStatus: "Concept study; not airworthiness evidence" },
  { id: "system-architecture", fileKey: "5fb005b7", title: "System Architecture, Autonomy, EDO Design and Integration", discussed: "2026-10", compiled: "2026-10-17", pages: 11, selfStatus: "Working study / development reference; not a code audit or verified pro forma" },
  { id: "propops8-reliability", fileKey: "805bb03f", title: "PropOps8 Reliability, EDO Visual System, Security & Compliance", discussed: "2026-10-18", compiled: "2026-10-18", pages: 10, selfStatus: "Session synthesis of design, engineering, security and compliance strategy; not legal advice" },
  { id: "let-homes-threads", fileKey: "98b5b03a", title: "EDO Triadic Genome, L.E.T. Homes, Seamless Threads and Research", discussed: "2026-10-09/11", compiled: "2026-10-17", pages: 13, selfStatus: "Study and design-research summary; not a specification, clinical claim or validation" },
  { id: "kern-fresno-phase1", fileKey: "9ee156f8", title: "Kern/Fresno Property Intelligence, Claude Handoff and Visual QA", discussed: "2026-10-09", compiled: "2026-10-17", pages: 4, selfStatus: "Internal research and design governance reference; no official parcel verification" },
  { id: "chronolayer", fileKey: "a2b98a0a", title: "ChronoLayer, EDO-Triadic Visual System, Digital Twins, Dance8-STUTTR", discussed: "2026-10-11/12", compiled: "2026-10-17", pages: 16, selfStatus: "Illustrative system study; not construction or investment advice" },
  { id: "design-engine", fileKey: "b3e496aa", title: "Design Identity, Development Engine, Stage 1 MVP, Digital Twin and UI System", discussed: "2026-10", compiled: "2026-10-17", pages: 12, selfStatus: "Design and product strategy summary" },
  { id: "fast-slow-portfolio", fileKey: "b77973ab", title: "Seamless Threads, Equipment, AI Fast / RE Slow & Portfolio Feedback", discussed: "2026-10-17", compiled: "2026-10-17", pages: 15, selfStatus: "Concept + synthetic scenarios; financial model hypothetical" },
  { id: "five-market-vault", fileKey: "c22ea897", title: "Five-Market Intelligence, Resilience, Vault Governance & Camera-First Robotics", discussed: "2026-10-11", compiled: "2026-10-17", pages: 15, selfStatus: "RESEARCH_ONLY" },
  { id: "sears-la", fileKey: "c7843add", title: "Sears Los Angeles Adaptive Reuse and Intelligent Building Systems", discussed: "2026-10-10", compiled: "2026-10-10", pages: 15, selfStatus: "Concept study; not a pro forma; not for construction" },
  { id: "plate8-suite", fileKey: "dad40a17", title: "Plate8 Entertainment Suite, Claude Integration & Responsive UI", discussed: "2026-10-04", compiled: "2026-10-18", pages: 8, selfStatus: "Ecosystem / interface study; does not change the B5R underwriting model" },
  { id: "ca-infrastructure", fileKey: "e1cd2318", title: "California Multifamily Infrastructure, Adaptive Reuse and Phased Development", discussed: "2026-10-17", compiled: "2026-10-17", pages: 10, selfStatus: "Working study; not a permit set or investment approval" },
  { id: "robotic-ecology", fileKey: "e1ed3f99", title: "Robotic Ecology, Triadic Genome & Systems Integration", discussed: "2026-10-10", compiled: "2026-10-17", pages: 17, selfStatus: "Session synthesis; visuals conceptual, not engineering approval" },
  { id: "triadic-dance8", fileKey: "f9af927e", title: "Triadic Genome & Responsive Architecture: Dance8 + Skate-Dance Fusion", discussed: "2026-10-10", compiled: "2026-10-17", pages: 14, selfStatus: "Design concept; not engineering validation" },
  { id: "kirtled", fileKey: "fece7f38", title: "Kirtled and Dance8 Spatial Music Integration", discussed: "2026-10-17", compiled: "2026-10-17", pages: 6, selfStatus: "Synthetic concept; architectural use is a proposed translation" },
  { id: "facade-fis", fileKey: "6837f7a2", title: "AIM-B5R Façade Intelligence System Complete Study v1.0", discussed: "2026-11-03", compiled: "2026-11-03", pages: 13, selfStatus: "Research / concept design / software implementation brief; not construction documents or a completed repository audit" },
  { id: "dance8-atlas", fileKey: "d217d261", title: "Dance8 Atlas: KIRTLED Global Resonance Network (ChatGPT proposal, 12 sections)", discussed: "2026-12-07", compiled: "2026-12-07", pages: 12, selfStatus: "Proposed additive module; conceptual previews, illustrative map geometry; not a verified implementation plan. Made canon by the owner 2026-12-07 (1.16.0); pages cite its numbered sections" },
  { id: "kirtled-player", fileKey: "7a60516d", title: "KIRTLED Cybernetic Player: Deep Engineering, Market, Safety, Cost, and Production Study", discussed: "2026-12-07", compiled: "2026-12-07", pages: 20, selfStatus: "Design research; no physical prototype tested; authorizes no build or procurement" },
  { id: "ai-drift", fileKey: "1bd6ab45", title: "Why AI Drifts, and What AlphaZero and Stockfish Can Teach AIM", discussed: "2026-12-11", compiled: "2026-12-11", pages: 10, selfStatus: "Analysis and architecture proposal; nothing implemented or tested by the study; AIM-DIB v0.1 is a proposed name. Made canon by the owner 2026-12-11 (1.19.0); pages cite its numbered sections, 10 being the closing recommendation" },
  { id: "programmable-habitat", fileKey: "0c57bc60", title: "AIM-B5R Architecture as a Living Interface (Programmable Habitat)", discussed: "2026-12-11", compiled: "2026-12-11", pages: 19, selfStatus: "Proposed research extension (P2); conceptual diagrams, illustrative calculators, no verified structural, material or energy claims. Made canon by the owner 2026-12-11 (1.20.0); pages cite its numbered sections" },
  { id: "structural-genome", fileKey: "817c9999", title: "AIM-B5R Structural Intelligence and Adaptive Furniture", discussed: "2026-12-11", compiled: "2026-12-11", pages: 16, selfStatus: "Proposed research (P2); assumed loads and illustrative budgets, not engineering; no finite-element analysis or member sizing. Made canon by the owner 2026-12-11 (1.20.0); pages cite its numbered sections" },
  { id: "hanwa-strategy", fileKey: "2e904049", title: "HANWA Innovation Solutions, Inc.: Founding Strategy v1.0 (with ChatGPT and Gemini follow-ups)", discussed: "2026-12-11", compiled: "2026-12-11", pages: 18, selfStatus: "Founding strategy pending legal review and confirmation of corporate status; hypothetical economics; funding facts and fees not re-checked; not legal advice. Made canon by the owner 2026-12-11 (1.20.0); pages cite its numbered sections" },
  { id: "context-dignity", fileKey: "75bf0861", title: "AIM-B5R Context & Dignity Engine: Locational Intelligence, Sensitive Design & Measurable Outcomes (Design Strategy v1.0)", discussed: "2026-11-06", compiled: "2026-11-06", pages: 15, selfStatus: "Design research v1.0, strategy and concept; concept visualizations, not site surveys; scenario economics hypothetical; OpenAI-assisted" },
];

export const studyById = (id: StudyId): Study => {
  const s = STUDIES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown study: ${id}`);
  return s;
};
