"""AIM-B5R visual archive inventory. Data only + register writers.

Every description below says only what the image visibly shows. Flags record
things that must be fixed or labelled before external use.
"""
import csv, hashlib, json, os, struct, sys

APPEND = "--append" in sys.argv
UPLOADS, OUT = [a for a in sys.argv[1:] if a != "--append"][:2]

# (upload id, received, concept, cross tags, title, what it shows, evidence/tech state, flags)
IMAGES = [
    # 2026-10-09 19:14 batch
    ("2d232e80", "2026-10-09", "ACQ-01", "", "Fresno County GIS portal screenshot A",
     "Phone screenshot (12:35) of gisportal.co.fresno.ca.us web map: aerial basemap, red road lines, pink zones.",
     "EVIDENCE_SCREENSHOT", "No parcel selected; layer names and legend not visible; capture date not on image"),
    ("5f9fba37", "2026-10-09", "ACQ-01", "", "Fresno County GIS portal screenshot B",
     "Phone screenshot (12:34) of the same portal at a different extent: pink zones along a road corridor.",
     "EVIDENCE_SCREENSHOT", "No parcel selected; layer names and legend not visible; capture date not on image"),
    ("85aedaee", "2026-10-09", "ACQ-01", "", "Fresno County GIS portal screenshot C",
     "Phone screenshot (12:34) of the portal with purple and green boundary lines (likely city limit / sphere of influence) and pink zones.",
     "EVIDENCE_SCREENSHOT", "Boundary meaning not labelled on image; confirm layer names before use"),
    ("5c9e4c2a", "2026-10-09", "DES-03", "EDO-01", "EDO triadic pavilion - kit of assembly",
     "White board: pavilion plan, exploded parts legend, connection details and assembly sequence.",
     "CONCEPT", "Dimensions and loads illustrative; structural review required"),
    ("f4a833f9", "2026-10-09", "DES-03", "", "EDO triadic pavilion - desert render",
     "Tensile perforated canopy on triadic masts over seating in a Joshua-tree desert.",
     "CONCEPT", ""),
    ("83549df9", "2026-10-09", "DES-03", "", "EDO triadic pavilion - open/closed states board",
     "Day (open) and night (closed) states, plan, sections, assembly icons and performance callouts.",
     "CONCEPT", "Performance callouts (shade %, cooling, wind retraction) are design goals, not tested"),
    ("30a87a8e", "2026-10-09", "EDO-01", "", "AIM EDO triadic genome - pattern families board A",
     "Dark board: triadic primitive, 2D geometric variations, 3D structures, pattern families, applications strip.",
     "CONCEPT", ""),
    ("d94eb305", "2026-10-09", "EDO-01", "", "AIM EDO triadic genome - pattern library board B",
     "Dark board: geometric library, dimensional exploration, pattern system, colour system, applications strip.",
     "CONCEPT", ""),
    ("950b24ed", "2026-10-09", "EDO-01", "BRD-01", "AIM EDO triadic genome - master board",
     "Dark board: the primitive, 2D geometries, 3D structures, 4D adaptive systems, pattern families, colour palettes, applications.",
     "CONCEPT", ""),
    # 2026-10-09 19:16 batch
    ("ad70a5f9", "2026-10-09", "BRD-01", "EDO-02", "AIM triadic plaza sculpture",
     "Large white/black/brown triadic sculpture in a plaza with AIM signage and a glass building.",
     "CONCEPT", ""),
    ("1cb08ab0", "2026-10-09", "EDO-01", "", "Triadic furniture - side table and lamp",
     "Side table and globe lamp on three-leg triadic bases (white, black, walnut).",
     "CONCEPT", ""),
    ("7a297e2b", "2026-10-09", "SYS-01", "WEAR-01", "Humanoid robot with triadic harness",
     "White/black humanoid robot with a triadic shoulder harness; 120-degree detail views.",
     "CONCEPT", "Robotics concept, not an installed system"),
    ("60ceabce", "2026-10-09", "WEAR-01", "", "Seamless Threads - triadic harness apparel",
     "Man and woman in white athletic wear with triadic harness straps; geometry-to-fashion detail panel.",
     "CONCEPT", ""),
    ("a2c546a8", "2026-10-09", "SYS-01", "", "AIM drone dock - land, charge, deploy",
     "Tripod triadic drone dock with quadcopter in desert; detail panels.",
     "CONCEPT", "Belongs to EDO Droid / drone track; not in Phase 1 scope"),
    ("c4e144dc", "2026-10-09", "SYS-01", "", "AIM Robotics tripod rover - inspect, move, maintain",
     "Three-leg rover with sensor head; 120-degree plan and detail panels.",
     "CONCEPT", "Belongs to EDO Droid track; not in Phase 1 scope"),
    ("5a5281c9", "2026-10-09", "EDO-02", "BRD-01", "AIM-B5R lobby wayfinding kiosk",
     "Triadic kiosk with screens in a lobby; AIM-B5R mark on the mast.",
     "CONCEPT", "Media surface concept; egress/accessibility review before use"),
    ("a3c1e801", "2026-10-09", "DES-03", "", "Triadic canopy lounge - desert",
     "Large triadic arch with fabric canopy over lounge seating at sunset.",
     "CONCEPT", ""),
    ("15a1ad15", "2026-10-09", "BRD-01", "EDO-01", "Triadic primitive - plan and perspective (MASTER)",
     "White background: three arms at 120 degrees in plan and perspective (white, black, brown).",
     "CONCEPT", "Master reference for generated visuals"),
    ("8a8eca4e", "2026-10-09", "EDO-01", "BRD-01", "Triadic primitive - rope (flat)",
     "Three ropes (white, black, brown) joined at 120 degrees, lying flat.",
     "CONCEPT", ""),
    ("8e6a61e0", "2026-10-09", "EDO-01", "BRD-01", "Triadic primitive - rope (standing)",
     "Three ropes joined in a standing tripod arch.",
     "CONCEPT", ""),
    ("caeeb4fd", "2026-10-09", "WEAR-01", "", "Seamless Threads - pets, inclusive fits, custom bodies",
     "Poster: dog vests, inclusive body types, wheelchair user, surface tech, closures, service/medical uses.",
     "CONCEPT", "Medical/health claims (vital signs, post-surgery, therapeutic) need regulatory review before publishing"),
    ("6ad172ce", "2026-10-09", "WEAR-01", "SYS-01", "Seamless Threads - cybernetic droid augmentation",
     "Poster: droid/human platform views, surface layers, functional zones, modular components, repair cycle.",
     "CONCEPT", ""),
    ("072854c1", "2026-10-09", "WEAR-01", "MED-01", "Stuttr - Seamless Threads performance system",
     "Poster: Stuttr lead in lit coat with two performers; performance, travel and studio modes.",
     "CONCEPT", "Also a Dance8 wardrobe reference"),
    ("5c931e2c", "2026-10-09", "WEAR-01", "", "Seamless Threads - women's adaptive line",
     "Poster: desert, urban, mountain, performance modes; close-ups, accessories, body mapping.",
     "CONCEPT", ""),
    ("661ef240", "2026-10-09", "WEAR-01", "", "Seamless Threads - men's adaptive line",
     "Poster: desert, urban executive, mountain, performance modes; material intelligence, inclusive fit.",
     "CONCEPT", ""),
    ("f4d2c3d2", "2026-10-09", "WEAR-01", "", "Seamless Threads - fabrication engine",
     "Poster: multi-material printing cell, process steps, lattice, repairable modules, cross-section.",
     "CONCEPT", "Materials (aerogel, phase-change gel, graphene) are aspirational, not specified"),
    ("d19e172c", "2026-10-09", "WEAR-01", "", "Body-to-surface workflow",
     "Poster: scan, mesh, pressure/thermal maps, genome interpretation, final suit; climate-tuned fits.",
     "CONCEPT", "Shows example heights/weights; body data needs consent and privacy rules if ever real"),
    ("503e32c1", "2026-10-09", "WEAR-01", "", "Seamless Threads - platform overview",
     "Poster: body capture, genome engine, materials, fabrication, climate modes, applications, strategic value.",
     "CONCEPT", ""),
    ("55e29b4e", "2026-10-09", "FUT-01", "EDO-01", "EDO 3's album screenshot (species / habitat / benefits)",
     "Phone screenshot of a 13-item photo album scrolled through EDO 3's posters.",
     "CONCEPT", "Derivative: screenshot of posters indexed separately"),
    # 2026-10-09 19:17 batch
    ("debc82ae", "2026-10-09", "FUT-01", "EDO-01", "EDO 3's album screenshot (genome / typologies / species)",
     "Phone screenshot of the same album scrolled through the genome, typologies and species posters.",
     "CONCEPT", "Derivative: screenshot of posters indexed separately"),
    ("9a9846f5", "2026-10-09", "LET-01", "OPS-01", "L.E.T. Airbnb + operations workflow",
     "Poster: 9-step operations cycle, guest journey, turnover, maintenance, portfolio dashboard, site filters, checklist.",
     "CONCEPT", "ILLUSTRATIVE NUMBERS (12 properties, 94% occupancy, $48K/mo, 2.4x CoC, +18%, ADR table); Airbnb trademark shown"),
    ("f675e301", "2026-10-09", "LET-01", "SYS-01", "Mobile Field Node - Kern County / Transect",
     "Truck, expandable trailer with sleep/kitchen/bath/command modules, drone pad, Kern route map.",
     "CONCEPT", "Step bar has two '4' steps and repeated text under Analyze/Operate"),
    ("17889625", "2026-10-09", "LET-01", "", "Valley Live-Work Node - Fresno",
     "Single-family pool home with outdoor kitchen; 13 room vignettes; system icons.",
     "CONCEPT", "Single-family STR concept, not the 10+ unit pilot; STR rules need checking per city"),
    ("7df10d8f", "2026-10-09", "LET-01", "", "Lumen Snow Node - Crestline",
     "Two-storey mountain home cutaway in snow; room vignettes; envelope callouts.",
     "CONCEPT", "Envelope specs (aerogel, triple glazing) are design intent"),
    ("538f966f", "2026-10-09", "LET-01", "DES-03", "Eon Desert Node - Twentynine Palms",
     "Desert home at dusk with rooftop triadic canopy, Stuttr media wall, self check-in, drone pad, EV charger.",
     "CONCEPT", ""),
    ("59c935b0", "2026-10-09", "LET-01", "OPS-01;BRD-01", "L.E.T. homes + workflow system",
     "Poster: brand DNA legend, four site contexts, home types, workflow stack, systems, accessibility, wayfinding.",
     "CONCEPT", "ILLUSTRATIVE NUMBERS on dashboard (12 properties, 94%, $48K, 2.4x)"),
    ("e1fd6298", "2026-10-09", "FUT-01", "EDO-01", "EDO 3's - from molecule to world",
     "Poster: six scales from molecular scaffold to district ecology; structure/signal/adaptation per scale.",
     "CONCEPT", "Speculative science framing; keep labelled conceptual"),
    ("13ce037f", "2026-10-09", "EDO-01", "FUT-01", "EDO 3's - benefits matrix",
     "Poster: eight claimed benefit areas of a three-symbol genome, with conceptual note.",
     "CONCEPT", "Typo 'intulligence'; benefits are conceptual, not demonstrated (poster says so)"),
    ("1c08bc52", "2026-10-09", "FUT-01", "EDO-02", "EDO 3's - habitat and civilization",
     "Poster: lattice city with towers and waterfalls; interior, civic, facade and material panels.",
     "CONCEPT", ""),
    ("d3cda707", "2026-10-09", "FUT-01", "", "EDO 3's - species atlas",
     "Poster: six speculative organisms (glider, grazer, sentinel, reef weaver, swarm pearl, builder).",
     "CONCEPT", "Header and footer read 'AIM-BSR' (typo for AIM-B5R)"),
    ("257a31d8", "2026-10-09", "FUT-01", "DES-03", "EDO 3's - structural typologies",
     "Poster: tower, porous shell, root column forest, bridge, canopy pavilion, reef megastructure.",
     "CONCEPT", "Header and footer read 'AIM-BSR' (typo for AIM-B5R)"),
    ("43cd7ec0", "2026-10-09", "EDO-01", "FUT-01", "EDO 3's - triadic genome system",
     "Poster: 4-base DNA vs three-strand genome, scaffold, pattern grammar, expressions across scales.",
     "CONCEPT", "Poster itself states 'not a literal scientific claim'; keep that label"),
    # 2026-10-07 (each uploaded twice)
    ("e15dfca3", "2026-10-07", "MED-01", "", "Stuttr crew - market street (wide)",
     "Crew in camo walking through a crowded wet market street at sunset, bridge and skyline behind.",
     "CONCEPT", "Dance8 / Stuttr scene reference, not AIM-B5R"),
    ("7501fcb1", "2026-10-07", "MED-01", "", "Stuttr crew - from a bus window",
     "Over-the-shoulder view from a yellow bus window onto the crew in the market street.",
     "CONCEPT", "Dance8 / Stuttr scene reference, not AIM-B5R"),
    ("fa812b4d", "2026-10-07", "MED-01", "", "Stuttr crew - food stall foreground",
     "Crew framed behind a vendor handing food across a grill.",
     "CONCEPT", "Dance8 / Stuttr scene reference, not AIM-B5R"),
    ("97527fb0", "2026-10-07", "MED-01", "", "Stuttr crew - reflection walk",
     "Crew walking toward camera over a wet reflective street.",
     "CONCEPT", "Dance8 / Stuttr scene reference, not AIM-B5R"),

    # 2026-10-11 batches (AIMV-047 onward)
    ("5440a778", "2026-10-11", "MED-01", "", "Stuttr 8-voice projector poster",
     "Masked performer with infinity staff, phoneme panels (AH, OH, TH, R, EE, L, CH), drones over arena crowd; STUTTR // 8-VOICE PROJECTOR title.",
     "CONCEPT", "Stuttr brand, not AIM-B5R"),
    ("e8ee3f86", "2026-10-11", "FUT-01", "EDO-01;MED-01", "EDO 3's Triadic Planet board (species atlas)",
     "Multi-panel board: planet with Sol/Aqua/Umbra realms, triadic periodic table, gene-to-form strip, species atlas, skateboard, music-video angles, Dance8 world, habitat panel.",
     "CONCEPT", "Logo misspelled 'AIM-BSR' in several panels; planet data fictional; Triadic Genome named Structure/Signal/Adaptation here; robotics sheets use Body/Mind/Habitat"),
    ("227ada4b", "2026-10-11", "FUT-01", "EDO-01", "Triadic Planet board (one genome, three realms)",
     "Realms banner, 20+ inhabitant tiles, periodic chart, gene-to-form strip, materials and applications, skateboard, planetary vistas, civilization scene.",
     "CONCEPT", "Triadic Genome named Structure/Signal/Adaptation here; robotics sheets use Body/Mind/Habitat"),
    ("2ca322f4", "2026-10-11", "FUT-01", "WEAR-01;MED-01", "Triadic Planet: EDO 3's living world",
     "Planet stats (1.03 g, 24.1 h, 18.6 C, 68% water), periodic table, atmosphere table (N2 76.5%), realms, inhabitants, fashion, skateboard, Dance8 panel.",
     "CONCEPT", "Planet stats differ from AIMV-055 (0.93 g, 25.6 h, 71% water, N2 72.4%); fictional"),
    ("08c62435", "2026-10-11", "FUT-01", "EDO-01", "Triadic World board (elemental system, habitats)",
     "Realms, elemental table with Earth vs Triadic atmosphere and ocean ions, genome panel, materials, skateboard, inhabitant line-up, habitats, transport, life cycle.",
     "CONCEPT", "Labels Fresno/Kern 'urban coastal' (both inland); X2/X3 colors swapped between top legend and genome panel; states 'Not a scientific claim'"),
    ("09e7e42b", "2026-10-11", "FUT-01", "EDO-01", "AIM Triadic Skateboard product board",
     "Lattice-deck skateboard, top and underside views, callouts: climate-responsive surface, adaptive lattice, sustainable materials.",
     "CONCEPT", "Product claims are concepts, untested"),
    ("b1349a30", "2026-10-11", "SYS-01", "EDO-01", "Triadic Modular Kit + Network Swarm",
     "Robot kit of parts (compute, sense, power, mobility, manipulation, interface, mission modules), phenotypes, fleet/cloud/building OS/digital twin network.",
     "CONCEPT", "Triadic Genome named Body/Mind/Habitat; world sheets use Structure/Signal/Adaptation; capabilities are concepts, not specifications"),
    ("8b0b813c", "2026-10-11", "SYS-01", "", "EDO-X/C/W/S extreme-environment variants",
     "Four robots: multi-terrain hybrid on rubble, facade crawler, surface boat, underwater ROV; shared EDO genome core and modules.",
     "CONCEPT", "Triadic Genome named Body/Mind/Habitat; world sheets use Structure/Signal/Adaptation; concepts, not specifications"),
    ("190f6e04", "2026-10-11", "FUT-01", "MED-01", "Triadic Planet board (planet data, inhabitants)",
     "Realms, genome system, planet data (0.93 g, 25.6 h, 71% water), atmosphere vs Earth (N2 72.4%), inhabitant heights, skateboard, Dance8 performance, architecture.",
     "CONCEPT", "Planet stats differ from AIMV-050; fictional"),
    ("c1f4696f", "2026-10-11", "SYS-01", "DES-01", "EDO-DX exterior drone",
     "Drone with rooftop dock, roof/facade, thermal, photogrammetry, envelope, perimeter observation, site mapping, adaptive reuse, sensor payloads.",
     "CONCEPT", "Autonomous docked flight and perimeter observation would need FAA waivers (beyond visual line of sight) and a privacy review; IP rating unverified"),
    ("d53933d1", "2026-10-11", "SYS-01", "DES-01", "EDO-I integrated building robot",
     "Ceiling-rail robot: MEP inspection, lighting service, package transfer, maintenance access, service core, power/data rails, mobile node family, digital twin UI.",
     "CONCEPT", "Concept; rail loads, life-safety and code review not done"),
    ("030818d9", "2026-10-11", "SYS-01", "OPS-03", "EDO-M building mobility and delivery robot",
     "Delivery AMR with lockers, elevator and door access, swap carts, fleet dock, five-step building logistics, tenant floor delivery.",
     "CONCEPT", "Genome listed as Goods/Tools/People/Buildings (four items); door/NFC access and audit trail imply resident data, so privacy review needed"),
    ("a08608e6", "2026-10-11", "SYS-01", "", "EDO-H home helper robot",
     "Home robot with arms: fetch, resident support, tidying, appliances, telepresence, inspection, privacy mode, home map, modules, charging dock.",
     "CONCEPT", "Triadic Genome named Body/Mind/Habitat; world sheets use Structure/Signal/Adaptation; privacy and safety claims are design goals"),
    ("63b8b93a", "2026-10-11", "SYS-01", "DES-01;DES-02", "AIM-B5R Robotic Ecology overview",
     "Six robot types around an adaptive-reuse brick building joined to new construction, with boat and underwater drone; shared genome, modules, cloud/building OS layers.",
     "CONCEPT", "Triadic Genome named Body/Mind/Habitat; world sheets use Structure/Signal/Adaptation"),
    ("bdc03a2b", "2026-10-11", "MED-01", "", "Stuttr Spies poster triptych",
     "Three posters: crew line-up (Mo, Ja, Ke, Jabo, Bo), 'Bullet in the Dark' train scene, Bourne-style audiobook key art.",
     "CONCEPT", "Stuttr brand, not AIM-B5R"),
    ("301069cb", "2026-10-11", "MED-01", "WEAR-01", "Dance8 skate-dance performance mode UI",
     "Live performance frame, scenes list, performer roster, motion clips, choreography map, music, audio-motion sync, camera, lighting, cue stack, timeline.",
     "CONCEPT", "Text errors: 'PERVIEW', 'MANY FERMS'"),
    ("1f3e3607", "2026-10-11", "WEAR-01", "MED-01", "Seamless Threads wardrobe board",
     "Eight performer looks (breaker, skater, Stuttr host, ensemble, tri-mop, couture), material close-ups, front/back turnarounds, swatches.",
     "CONCEPT", "Text error: 'SULTURAL INTELLIGENCE'"),
    ("e3c9dffe", "2026-10-11", "MED-01", "DES-03", "AIM-B5R environment concepts: six fusion-performance sets",
     "Breakyard plaza, waterway halfpipe, root-column forest, lattice tunnel, rooftop canopy, night festival arena; world, performance and visual-identity strips.",
     "CONCEPT", "AIM-B5R brand used on music-video sets"),
    ("41b7c3fa", "2026-10-11", "MED-01", "", "Skate-dance plaza render",
     "Dancers and skaters on a wet reflective plaza under a lattice canopy with a braided column, crowd on terraces, sunset.",
     "CONCEPT", ""),
    ("4244356e", "2026-10-11", "MED-01", "", "Dance8 Triadic World creative director UI",
     "Preview, scene composition, environment and weather, motion clips, choreography map, audio-motion sync, camera cue stack, performers, wardrobe, lighting, timeline.",
     "CONCEPT", ""),
    ("464aa60c", "2026-10-11", "MED-01", "", "Dance8 live performance UI",
     "Live performance frame, eight performers, scene browser, audio-reactive, camera modes, lighting presets, choreography timeline.",
     "CONCEPT", ""),
    ("826675b7", "2026-10-11", "MED-01", "FUT-01", "Triadic World music video camera angles",
     "Six frames: worm's-eye canopy, top-down plaza, low tracking forest, macro lattice, drone reveal, orbital performance.",
     "CONCEPT", "Logo misspelled 'AIM-BSR'"),
    ("50b8ec1f", "2026-10-11", "FUT-01", "DES-03", "Canopy festival waterway render",
     "Timber lattice canopy over a circular dance stage, terraces, waterfalls, canopy boats and mountains at sunset.",
     "CONCEPT", ""),
    ("cfb9022f", "2026-10-11", "DES-01", "EDO-01;OPS-05;MED-01", "AIM-B5R Chronolayer hybrid future sheet 01",
     "Dark board: adaptive-reuse vertical city hero, exploded layer axon, longitudinal section (B1 to roof 74 m), drone site view, synthetic building-camera panel, lifecycle 2024 Q4 to 2028+, material palette, colour system and usage guide.",
     "CONCEPT", "'Canonical' colours (navy #081F33, cyan #00D6FF, magenta #FF2D9B) differ from Intelligence OS v3.2 (#1B243D, #3DDCE8, #E92AD6) and from AIMV-071; magenta relabelled narrative/risk/media; lifecycle numbers out of order (01,02,04,08,05,07,07,08,09); top band 8 steps vs timeline 9; dates illustrative, not a schedule"),
    ("29c37934", "2026-10-11", "DES-01", "OPS-05;MED-01", "AIM-B5R Adaptive Reuse Concept board",
     "Dark board: existing DTLA building, linework, exploded components, section with programme and robot riser, 2028 future perspective, 20x20 ft typical unit plan with robot delivery path, lifecycle 2026.04 to 2028.01, drone site view, EDO pattern and colour system.",
     "CONCEPT", "Labels a generated image 'PHOTO 2026.04.12' and 'MEASURED GEOMETRY / POINT CLOUD + BIM'; no photo or survey exists, relabel CONCEPT before any use; 'TARGET 2028' reads like a real schedule; colours differ from v3.2 and AIMV-070; magenta = STUTTR/Dance8 conflicts with v3.2 magenta = loss/exposure; garbled plan text; robot path inside a dwelling needs privacy review"),
    ("def628bd", "2026-10-11", "DES-01", "SYS-01;OPS-05", "AIM-B5R Chronolayer sheet 01 - Assess / Instrument",
     "White sketch board: adaptive-reuse mixed-use perspective, exploded axon with robotic building layer, section with drone docking and robotic service zone, drone and building camera 'live feed' panels, observed / inferred / verified legend, T0 to T4 time strip.",
     "CONCEPT", "Drone panel shows real coordinates (6.5247 N, 3.3792 E, Lagos) and 'LIVE FEED / REC' on renders; label as concept. Observed / inferred / verified legend fits the evidence model"),
    # 2026-10-11 evening batch (Dance8 / State8 / Stuttr updates)
    ("853d9441", "2026-10-11", "MED-01", "EDO-01", "Dance8 Scene Atlas + Output Modes",
     "Eight scene types (dance battle, skate-breakdance, concert, atrium, rooftop, cinematic mission, abstract pattern, urban festival) with camera, choreography, lighting, environment and narrative rows; three budget output modes; best-budget workflow; music-to-render pipeline; customization interface.",
     "CONCEPT", "Footer says synthetic concept UI, not live data. Output settings offer 4K/8K; the Dance8 renderer is 1080 short side today"),
    ("2207b952", "2026-10-11", "MED-01", "EDO-01", "Dance8 Music Video UI - live style generator",
     "Audio input and analysis, runtime dashboard, performer state tracking, camera cue system, lighting layers, motif engine, stage zoning, scene presets, lyric emphasis, skateboard/breakdance triggers, style builder, export.",
     "CONCEPT", "Synthetic concept UI label present. Live pose tracking of real dancers needs consent. Camera list adds crane, handheld and 360 beyond the six shots in code"),
    ("528a237b", "2026-10-11", "MED-01", "", "Dance8 Time Segment Engine",
     "1D-8D segmentation ladder (micro 0.001-0.1 s up to full set 30-90+ min), signal-to-scene flow, multi-layer timeline 0:00-5:00 (intro, build, drop A, break, drop B, chill, climax, outro), dimensional mapping panels, budget-first stack, style recipe.",
     "CONCEPT", "Uses 1D-8D for time scales (section 01) and for pattern dimensions (section 04) on the same sheet. Fixed-second ranges misplace slow songs (66 BPM: 8-bar phrase = 29 s). Drop, chill and climax are not in the code's section list"),
    ("4d36bf90", "2026-10-11", "EDO-01", "MED-01", "Dance8 Pattern Dimension System 1D-8D",
     "Dimensional ladder: line, grid, volume, time, branching, multisensory, semantic world, adaptive meta-system; pattern applications; Triadic Genome as Body-Mind-Habitat; colour language including drawing field.",
     "CONCEPT", "Triadic Genome named Body/Mind/Habitat (matches robotics sheets, not Structure/Signal/Adaptation)"),
    ("779685b6", "2026-10-11", "MED-01", "", "Dance8 Stuttr Spies Performance Mode",
     "Performance scene, six mission modules, stage zone map, timeline 00:00/48:32 with chapters at 0:00, 8:14, 16:27, 25:11, 36:08 and 46:01, camera angles, motion clip queue, decision trace, pattern animation layer, Stuttr-to-Dance8 system link, State8 sync data, live output.",
     "CONCEPT", "Typo: 'PATTEER ANIMATION LAYER'"),
    ("b2198e3f", "2026-10-11", "MED-01", "EDO-01", "Dance8 Beatlens pattern motion genome",
     "System overview, triadic pattern engine ring (signal / motion / environment) with eight performers, pattern animation flow, animation modules, EDO pattern library, functional roles.",
     "CONCEPT", "Performer labels read P01, P02, P07, P08 and P06 four times (P03-P05 missing); garbled ring words ('AMPUEX', a second 'GENERATE')"),
    ("ce685380", "2026-10-11", "MED-01", "", "State8 Stuttr Spies Episode Navigator + Voice Matrix",
     "Episode hero, mission brief, six-episode queue with durations, chapter navigator, character web, voice matrix, location atlas, sound cue library, threat levels, decision trace, evidence clips, listening modes, series timeline.",
     "CONCEPT", "CH.4 Train Diversion at 16:11 comes before CH.3 at 16:27 (other sheets: 25:11). Episode 2-6 titles and evidence-clip durations differ from AIMV-080"),
    ("34883b77", "2026-10-11", "MED-01", "", "State8 Stuttr Spies Category Atlas 01",
     "Series identity, eight core categories, featured mission (Tunnel, Train, and the Teeth), voice stack, episode interface, Stuttr profile, world lore, threat levels, evidence clips, season timeline E01-E06.",
     "CONCEPT", "Season titles E02-E06 differ from AIMV-079's episode queue. Mission 01 duration reads '6 Episodes' but it is one 48:32 episode with 6 chapters"),
    ("29fa072d", "2026-10-11", "MED-01", "", "Stuttr Spies decision trace detail (phone crop)",
     "Close-up of the Performance Mode decision trace: six mission rows with branch lines, narrative-choice circles and key-moment triangles.",
     "CONCEPT", "Shows the 'PATTEER' typo"),
    ("6b2d59a6", "2026-10-11", "BRD-01", "DES-01;MED-01", "AIM-B5R / Dance8 / Stuttr architecture triptych A",
     "Three sheets: AIM-B5R adaptive reuse (context, analysis, axon, section, unit plan, materials, EDO pattern, lifecycle), Dance8 narrative performance building, Stuttr bridge infrastructure.",
     "CONCEPT", "Uses STUTTR for smart urban infrastructure, while Stuttr is the AI music / audiobook brand everywhere else"),
    ("77064c38", "2026-10-11", "BRD-01", "DES-01;MED-01", "AIM-B5R / Dance8 / Stuttr architecture triptych B",
     "AIM-B5R existing 1965 to 2028 proposal, section and unit plan; Dance8 culture venue axon, ground plan and experience sequence; Stuttr infrastructure toolkit, section and site plan.",
     "CONCEPT", "Same Stuttr naming conflict; dates and scales are illustrative"),
    # 2026-10-11 18:21 batch (final revision layer)
    ("fb45aa1a", "2026-10-11", "BRD-01", "DES-01;MED-01", "AIM-B5R / Dance8 / STUTTR integrated design strips",
     "Three horizontal strips: AIM-B5R context, linework, exploded axon, environmental section, perspective; Dance8 concept venue, form exploration, spatial experience, program axon, daylight section; STUTTR structural logic, MEP, construction phasing 2026.04-2028.01, details, smart operations BMS dashboard.",
     "CONCEPT", "SUPERSEDED draft. 'BMS DASHBOARD LIVE' shows energy -32%, water -40%, carbon -55%, occupancy 67%: invented operating numbers. Uses STUTTR as a building-engineering brand. Rainbow phase bar"),
    ("ac07fa0b", "2026-10-11", "DES-01", "OPS-05;SYS-01", "AIM-B5R Chronolayer hybrid future sheet 03 (urban systems)",
     "Hybrid district hero, site analysis, district axon, longitudinal section +74 m to -24 m, drone digital-twin view, synthetic street camera, lifecycle 2024.06-2030+, robotics and mobility, material palette, 'canonical' colour system.",
     "CONCEPT", "SUPERSEDED by Color-Governed v0.2. 'MEASURED CONTEXT / POINT CLOUD + BIM ALIGNMENT' with no survey; rainbow lifecycle bar with numbers out of order; colour hex values differ from v3.2"),
    ("d9b02c9c", "2026-10-11", "DES-01", "OPS-05;SYS-01", "AIM-B5R Chronolayer hybrid future sheet 02 (interiors)",
     "Hybrid atrium, interior linework, interior layer axon, section with robot riser, typical unit plan with robot delivery route, co-work lounge, building camera overlay (people count, CO2, energy), material palette, 'canonical' colour system.",
     "CONCEPT", "SUPERSEDED by Color-Governed v0.2. Camera overlay is labelled synthetic, but 'OCCUPANCY MAP LIVE' and the robot route inside a dwelling need privacy review; colour hex values differ from v3.2"),
    ("cdb2a12d", "2026-10-11", "MED-01", "", "STUTTR sheet 01 - Spies! Mission Atlas",
     "STUTTR eight-voice projector hero, synthetic story-world skyline, mission briefing system map (STUTTR, BO, JA, JABO, MO, KE), neutral sequence Brief-Infiltrate-Override-Escape-Debrief, colour contract.",
     "CONCEPT", "Legend states the AIM diagnostic contract (cyan on-plan, magenta exposure) on an entertainment sheet; 5-step mission vs 6 chapters on AIMV-079/080; map title overlaps the BO node"),
    ("76fc717f", "2026-10-11", "MED-01", "", "STUTTR sheet 02 - Tunnel, Train and the Teeth",
     "Vector undercarriage scene (satellite blackout, switch 88, train diversion), five controlled shots, five storyboard panels, neutral sequence Roof-Tunnel-Switch-Depot-Exit, colour contract.",
     "CONCEPT", "Same diagnostic legend on an entertainment sheet; 5 beats vs 6 chapters elsewhere"),
    ("50904d31", "2026-10-11", "MED-01", "", "STUTTR sheet 03 - SYNAPSE music + mission fusion",
     "SYNAPSE artist canon image, voice architecture (STUTTR, JABO, BO, JA, MO, KE), audio-to-visual projection lanes, storyboard (Sludge 92 BPM, HVAC Kings 132 BPM, Override 185 BPM studies), colour contract.",
     "CONCEPT", "Titled eight-voice projector but lists 6 voices; voice roles differ from AIMV-079; magenta waveforms under a legend that defines magenta as exposure"),
]
DUPLICATES = {  # duplicate upload -> original upload (byte-identical)
    "19f1f85a": "e15dfca3", "5cc46aa3": "7501fcb1", "db7e7968": "fa812b4d", "0bac1954": "97527fb0",
    # 2026-10-11 re-uploads
    "330bc4aa": "5c9e4c2a", "7a1fd83b": "f4a833f9", "9f959f07": "83549df9", "9521bbc4": "29c37934",
    "458b5d1f": "cfb9022f", "ed3396a2": "29c37934", "72477c27": "29c37934", "9e4987ba": "def628bd",
}
EXCLUDED = {  # uploads that are not generated imagery
    "e120a759": "Screenshot of the Tally intake form (product QA), not concept imagery",
    "87490963": "Screenshot of the Tally intake form (product QA), not concept imagery",
    "08f1d91d": "Screenshot of a test CSV (product QA), not concept imagery",
}
DERIVATIVES = {"55e29b4e": "album screenshot of FUT-01/EDO-01 posters", "debc82ae": "album screenshot of FUT-01/EDO-01 posters",
               "29fa072d": "phone crop of AIMV-077",
               "cdb2a12d": "page 4 of the Dance8 + STUTTR poster PDF v1", "76fc717f": "page 5 of the Dance8 + STUTTR poster PDF v1",
               "50904d31": "page 6 of the Dance8 + STUTTR poster PDF v1"}

# Later batches. `src` is the file's path inside the uploads folder; `upload`
# is the name recorded in the register (for a file from a zip, the zip and the
# path inside it). Run the whole inventory again with every upload present, or
# add only these rows to the committed register with
#   python3 tools/inventory.py --append <uploads folder> <archive folder>
# (src, upload, received, concept, cross tags, title, what it shows, tech state, flags, derivative note)
ADDED = [
    # 2026-11-06: Context & Dignity Engine board, the Façade Intelligence System pack's figures, two Dance8 concepts
    ("1f78c4ac-image.png", "1f78c4ac-image.png", "2026-11-06", "DES-01", "DES-03;EDO-02",
     "AIM-B5R Context + Dignity + Performance - four proposed site responses",
     "Navy board, four renders: DTLA / Adaptive Reuse (brick building with fire escapes, storefront windows showing furnished bedrooms, pierced metal canopy, bus), Huntington Beach / Coastal (white multifamily with timber screens, shade sails, planted court, pier and ocean), Crestline / Lumen (dark timber building in pines, outside stair with a cyan light strip, exit sign), Twentynine Palms / Eon (single-storey desert units, solar canopy, Joshua trees, magenta screens, water tank). Subtitle: conceptual visualizations, not photographs of actual sites.",
     "CONCEPT", "Storefront windows show bedroom interiors: model or consented interiors only, never live units (canon B5R-48, GOV-29 proposed). Footer typo 'residents needs'. Place names paired with the Lumen and Eon lab names are not verified sites", ""),
    ("c961aa72/assets/fig_01_pipeline.png", "c961aa72-AIM_FIS_Complete_Report_Claude_Handoff_v1.zip: assets/fig_01_pipeline.png", "2026-11-06", "EVID-01", "DES-01",
     "AIM-FIS evidence-to-installation pipeline (façade study figure 1)",
     "Five boxes: 01 Survey (geometry + openings, history + constraints), 02 Analyze (view, sun, thermal, utilities + risk), 03 Configure (flat modules + art, material + budget), 04 Verify (hard gates + E/S/C, professional review), 05 Operate (asset IDs + service, measure + learn). Footer: source-backed data, no invented compliance, retrofit and new-build share a module library.",
     "CONCEPT", "", ""),
    ("c961aa72/assets/fig_02_functional_zoning.png", "c961aa72-AIM_FIS_Complete_Report_Claude_Handoff_v1.zip: assets/fig_02_functional_zoning.png", "2026-11-06", "DES-01", "",
     "AIM-FIS functional zoning elevation (façade study figure 2)",
     "Schematic elevation, seven window bays on three floors: gold vertical screens on the end bays, cyan bars over four centre windows, one magenta service panel, 'History / Art' and 'Utility Access' panels at street level. Legend: cyan protected resident outlook, gold targeted privacy / shading, magenta service-access mask. Labelled schematic only.",
     "CONCEPT", "Legend gives magenta a service meaning; the AIM diagnostic colour contract keeps magenta for loss / exposure (design rules below)", ""),
    ("c961aa72/assets/fig_03_wall_assembly.png", "c961aa72-AIM_FIS_Complete_Report_Claude_Handoff_v1.zip: assets/fig_03_wall_assembly.png", "2026-11-06", "DES-01", "",
     "AIM-FIS flat-first wall assembly (façade study figure 3)",
     "Exploded diagram of six layers: host wall (retain / repair), WRB / flashing (verify assembly), subframe (loads / anchors), service gap (access / drainage), flat panel (material + art), screen (optional shade). Warning line: do not equate a decorative screen with a tested, code-compliant exterior wall assembly.",
     "CONCEPT", "", ""),
    ("c961aa72/assets/fig_04_view_diagram.png", "c961aa72-AIM_FIS_Complete_Report_Claude_Handoff_v1.zip: assets/fig_04_view_diagram.png", "2026-11-06", "DES-01", "",
     "AIM-FIS two-sided experience, street versus apartment (façade study figure 4)",
     "Wall section with one window: a standing figure on the street side (context, wayfinding, privacy) and a seated resident inside (daylight, sightlines, comfort), with sight lines through the window. Note: optimize both sides; refuse a spectacular treatment that degrades habitability.",
     "CONCEPT", "", ""),
    ("c961aa72/assets/fig_05_reference_mosaic.png", "c961aa72-AIM_FIS_Complete_Report_Claude_Handoff_v1.zip: assets/fig_05_reference_mosaic.png", "2026-11-06", "DES-01", "EDO-02",
     "User-supplied façade reference sheets 1-5 (façade study figure 5)",
     "Five collage sheets of façade photographs and renders: perforated and patterned screens, curved and kinetic skins, green walls, murals, coloured glass, folded panels.",
     "CONCEPT", "Third-party photographs and renders, rights unknown: internal reference only, never published or used as a generation reference. Many show curved, kinetic or planted skins that canon disables (F7)", ""),
    ("c961aa72/assets/fig_06_four_contexts.jpg", "c961aa72-AIM_FIS_Complete_Report_Claude_Handoff_v1.zip: assets/fig_06_four_contexts.jpg", "2026-11-06", "DES-01", "DES-02;DES-03",
     "AIM-B5R Façade Intelligence System - four contexts (façade study figure 6)",
     "Four renders with AIM signage: DTLA Adaptive Reuse (brick building, large mural of a woman's face, pierced copper screen, sign to Residences, Leasing, Deliveries, Parking), 29 Palms New Construction (vertical timber fins, Joshua trees, AIM B5R wordmark), Huntington Beach Coastal Multifamily (cyan wave-perforated balcony panels, palms, lifeguard tower), Crestline Mountain Multifamily (timber and stone in pines, copper screen, outside stair). Icon strip: location, view, lighting, architecture, wayfinding, utility, space, thermal, history.",
     "CONCEPT", "The mural face is part of a generated image; a real mural needs the artist's and the owner's consent. 29 Palms is 'new construction' here but a desert test node in the context study (AIMV-090)", ""),
    ("c961aa72/assets/fig_07_gates.png", "c961aa72-AIM_FIS_Complete_Report_Claude_Handoff_v1.zip: assets/fig_07_gates.png", "2026-11-06", "EVID-01", "DES-01",
     "Mandatory gates before weighted scoring (façade study figure 7)",
     "Seven boxes: G1 fire / life (safety), G2 structure (load paths), G3 envelope (water / air), G4 habitability (light / views), G5 legal / hist. (approvals), G6 operations (access), G7 capital (feasibility). Footer: any material failed gate means stop, revise or escalate; no aesthetic score can override it.",
     "CONCEPT", "G1-G7 clash with the dataset gates G0-G6: canon names them FG1-FG7 (B5R-40). Canon makes a failed gate KILL (B5R-44), not 'stop, revise or escalate'", ""),
    ("a3e08bc5-image.png", "a3e08bc5-image.png", "2026-11-06", "MED-01", "",
     "Neon dojo robot with nunchaku (still)",
     "Armoured humanoid figure in black with magenta light lines, nunchaku crossed at the chest, in a dark training room with pink neon ceiling strips, floor haze, hanging punching bags and two screen consoles.",
     "CONCEPT", "Not a named character in the Stuttr or Dance8 rosters: the owner says who it is before it becomes a Kling reference. The consoles show decorative charts, not data", ""),
    ("c3717e52-image.jpg", "c3717e52-image.jpg", "2026-11-06", "MED-01", "",
     "Neon dojo robot with nunchaku (ten-second clip, contact sheet)",
     "Ten frames labelled 00s to 09s: wide stance, nunchaku swings with magenta light trails, close-ups of the gloved hand and nunchaku with a ring overlay, holographic chart panels behind.",
     "CONCEPT", "Same figure as AIMV-098. The charts are decoration, not data", "frames of a 10 s video (the video was not supplied)"),
    ("19e7df26-image.png", "19e7df26-image.png", "2026-11-06", "MED-01", "EDO-01",
     "Skate-breakdance crew on a gold plaza",
     "A dreadlocked breaker in a one-hand freeze, in black, white and gold Voronoi-pattern clothing with straps; behind him breakers in the air and skaters on boards in matching outfits; a skateboard at the top right edge; a glowing gold floor of circles and triangles on a wet plaza; lattice arches, towers and a crowd at dusk.",
     "CONCEPT", "Lead dancer not matched to a named character (refs/cast). If the floor is meant as the Kirtled lattice, its triangles should follow the canon layout (D8-06); as drawn it is decorative", ""),    # 2026-11-11: the AIM-OCULAR boards, checked against canon in docs/aim-b5r/AIM_OCULAR.md
    ("cb1a1235-image.png", "cb1a1235-image.png", "2026-11-11", "BRD-01", "EVID-01;OPS-05;SYS-01;EDO-02",
     "AIM-B5R Ocular Intelligence OS board (AIM-OCULAR)",
     "Title 'AIM-B5R Artificial Intelligence Multifamily | Ocular Intelligence OS: See, Assess, Decide, Build, Operate, Grow'. Five lens figures: a gold anime-style eye (Perception: micro-sensing of units, people, use), a bearded old man (Wisdom (Odin): site, history, value), an eye in a blue pyramid (Omniview: AIM-B5R core), a one-eyed ogre (Strength: systems, risk, durability) and a crowned red-and-black figure with a trident (Duality: tenants, community, health). Left, an 'Ocular Stack': Site, Building (with a dome camera), Tenant, Capital and Future Eyes. Centre, a mid-rise with a giant LED eye screen, gold lattice panels, a mural of the crowned figure, pedestrians and a sidewalk delivery robot. Right, a 'Triadic Ocular Engine' (AIM, EDO and GENOME eyes 120 degrees apart) and 'AIM-B5R Outcomes (Typical Ranges)' bars. Bottom, the Assess-to-Repeat lifecycle with a heat map, floor plan, chart and a 'B5R 92' dial; locational examples DTLA (Test Cell), HB (Lifestyle Density), 29 Palms (Execute Sandbox), Crestline (Lumen Labs); value and result text; a man in a headset before a holographic city.",
     "CONCEPT", "Stops on GOV-29: the Tenant Eye tracks behaviour and risk. Outcome ranges, the B5R 92 dial and 'healthier tenants' are invented (GOV-17, VIS-05). AIM expanded as 'Artificial Intelligence Multifamily' (TRI-14). Eye-in-pyramid shown as the core mark (VIS-11). LED eye screen is F7, disabled (B5R-41). Street robot (ROB-06). Text defects: 'TRI/ADIC', 'SAMPLES' over '(EXAMPLES)'. Owner 11 Nov: figures on hold, the AIM-OCULAR name stays, HB stays a concept. See docs/aim-b5r/AIM_OCULAR.md", ""),
    ("476e3514-image.png", "476e3514-image.png", "2026-11-11", "DES-01", "OPS-03;OPS-05;ACQ-01;EDO-02",
     "AIM-OCULAR DTLA Test Cell 01 board",
     "Title 'AIM-OCULAR | AIM-B5R DTLA Test Cell 01: adaptive reuse multifamily prototype, intelligent building + capital decision engine', with AIM (Intelligence), EDO (Reduction), Triadic (Balance) and Genome (Adaptation, DNA-helix icon) marks. Left, a five-storey stone and brick building at dusk: gold triangular perforated screens across the upper windows, cyan light strips, a rooftop terrace with umbrellas and solar, a vertical 'AIM-B5R DTLA Test Cell' banner, street number 408, ground-floor windows labelled 'Living Units' (a furnished bedroom) and 'Building History', a wheelchair user at the entry, downtown towers behind; callouts for rooftop community, daylight + shading ('perforated fins reduce heat'), occupant view, historic fabric, accessible entry ('ADA-compliant') and street + wayfinding ('active storefront, unit preview'). Centre, a 'Digital Twin (BIM)' cutaway with floor labels and resident, street and building-self-knowledge views. Right, Facade (condition fair, 2 envelope leaks, 4 window seals, shade performance within target, historic review required), Operations (riser, submeter, HVAC, elevator and network statuses; four example work orders with priority and confidence) and Capital (baseline vs after-upgrade bars for energy, water and opex; a phased upgrade package). Bottom, Observe, Verify, Decide, Measure.",
     "CONCEPT", "Stops on B5R-39: screens cross the historic upper façade. DTLA as a test cell conflicts with B5R-51 (desk research only) and B5R-45 (first façade pilot in Fresno); 408 is a render number, not a site, and a test cell is never an employer's building (GOV-16). Statuses, condition counts and capital bars are invented (GOV-17, VIS-05); 'ADA-compliant' is an unverified approval. The 'Living Units' window shows an interior: model or consented only (B5R-48). DNA icon for the genome (TRI-04). Digital twin before a deal (B5R-04). See docs/aim-b5r/AIM_OCULAR.md", ""),
    # 2026-11-13: the Dance8 virtual facility boards, checked in docs/DANCE8_SERIES.md
    ("d8fd109f-image.png", "d8fd109f-image.png", "2026-11-13", "MED-01", "BRD-01",
     "Virtual Facility Value for Dance8 board",
     "Title 'Virtual Facility Value for Dance8: clip-idea matrix, production workflow, and album implementation', header 'AIM, Dance8, KIRTLED, Skid Row DTLA'. Top left, a night street view of a building with an 'AIM-B5R Dance8 KIRTLED Production Facility, Skid Row DTLA' banner, a large mural of a woman's face, KIRTLED and Triadic World screens, people on the sidewalk and downtown towers; top centre, a blue wireframe of the building captioned 'a digital twin for Dance8 production'. Centre, a 'Dance8 v1.4.0' interface mockup: EDO EDO BOY (lead rapper / rhythmic architect), NIKA NIKA (melodic counterpoint / precision rapper) and IARA IARA (rhythmic hook leader / improvisational rapper); a seven-step workflow (song intake, movement analysis, pattern planning, clip generation, review / approve, render, archive and reuse); a clip timeline at 0:58 / 3:24; a project panel for 'KIRTLED Album 01' (songs 10-14, clip library 192+). Right, a 'digital twin map' placing the seven steps on floors L1 to L4. Below, a nine-family clip idea matrix, a production value strip and an 'AIM digital walls' panel.",
     "CONCEPT", "AIM-B5R branding on a Dance8 media set (GOV-15). 'Digital twin' of a facility that does not exist (B5R-04): call it a virtual set. Songs 10-14, clip library 192+, 'v1.4.0' and the timeline are invented (GOV-17); the interface is a mockup, not the built app. IARA IARA labelled in green, canon gold; the rapper roles match D8-22. Faster, higher-quality and tighter-sync claims are unmeasured (D8-05). Text baked into the image (GOV-23). The mural face is generated. See docs/DANCE8_SERIES.md", ""),
    ("ff997750-image.png", "ff997750-image.png", "2026-11-13", "MED-01", "EDO-01",
     "KIRTLED Hall + Album Media Wall board",
     "Title 'KIRTLED Hall + Album Media Wall: interior performance space for Dance8 music videos'. A large hall with a glowing gold tree sculpture, a curved media wall (STUTTR C.L.O.Y.N.E., KIRTLED, AIM Album, Triadic World, EDO Textile), a triangle-in-circle floor, a camera on a track, operators at monitors and motion-capture dancers; a column reading 'AIM-B5R x Dance8 KIRTLED Hall, Skid Row DTLA, adaptive-reuse performance production studio'. Three performers in black jackets lettered 'AIM EDO Triadic Genome System': IARA IARA (green accents, Brazilian flag, rhythmic hook leader / improvisational rapper), EDO EDO BOY (blue, lead rapper / rhythmic architect), NIKA NIKA (magenta, German and Greek flags, melodic counterpoint / precision rapper). Panels: facility overview, triadic stage geometry, camera lanes (A hero, B orbit, C close, dolly ring, drone overhead), media-wall modes, performance modes (solo, trio, skate-break), 'the KIRTLED core' (AIM intelligence, EDO expression, Triadic movement, Genome adaptation), why the hall helps, key specs (hall about 1,200 m2 / 12,900 ft2, performance ring 18 m / 59 ft, 270-degree media band about 60 m / 197 ft, motion capture up to 24+).",
     "CONCEPT", "'The KIRTLED core' gives AIM, EDO, Triadic and Genome new meanings: AIM is never expanded (TRI-14), EDO and Triadic name a namespace (TRI-03), Genome is a design grammar (TRI-13). IARA IARA in green, canon gold; the rapper roles and flags match D8-22 and KIRTLED_TRIO (owner confirmed 13 Nov). Hall, ring, wall and capture figures are illustrative with no site (GOV-17); the metric and imperial figures agree. 'Saves time and cost' is unmeasured (D8-05). C.L.O.Y.N.E. is Stuttr, the rap artist, and the Cloyne music of the Kirtled Dance8 centre (owner, 13 Nov). AIM-B5R branding on a media set (GOV-15). Text baked into the image (GOV-23). See docs/DANCE8_SERIES.md", ""),
    ("8643c856-image.png", "8643c856-image.png", "2026-11-13", "MED-01", "DES-01;EDO-02",
     "KIRTLED Form into Facility board (Skid Row DTLA)",
     "Title 'KIRTLED Form into Facility: triadic program, G.A.T.E.S. compliance, and adaptive reuse logic for Skid Row DTLA'. A four-storey industrial building at dusk with a mural of a woman's face, KIRTLED screens, an 'AIM-B5R Dance8 KIRTLED Production Facility' banner, street number 527, a rooftop terrace and tents along the sidewalk; a map pin on 'Skid Row' in DTLA. Panels: a project overview ('a rigorous adaptive-reuse conversion of an existing industrial building in Skid Row DTLA into a KIRTLED live-work production facility ... through an AIM-B5R operations core'); the Kirtled instrument as a building program (Song Lab A, Dance Hall B, Stage C around an AIM-B5R operations core); a dance hall plan; an exploded axonometric (B1 support, L1F song lab and public frontage, L1 dance hall, L2 stage / edit / render, L3 AIM-B5R core, L4 live-work, roof capture terrace); simplified floor plans; eight 'G.A.T.E.S. wall systems'; contextual rules ('Skid Row DTLA compliance', ADA-compliant circulation); outcomes ('not a concept only', 'a credible, buildable conversion').",
     "CONCEPT", "Presents a real building: live-work and production is mixed use, never underwriting (B5R-33); no lot is selected (GOV-30 HOLD); 'buildable', 'compliant' and 'not a concept only' are unverified claims (VIS-05). AIM-B5R operations core inside a media facility (GOV-15). Street number 527 and the Skid Row pin read as a real address: remove (GOV-16). Tents along the sidewalk show residents of a real neighbourhood as backdrop: remove before external use. Instrument arms mapped to rooms, though D8-21 arms hold triads. G.A.T.E.S. is a name, not a standard to comply with (TRI-13). Kinetic and LED wall systems are disabled on real façades (F7, B5R-41). Owner 13 Nov: regenerate without the street number, tents and AIM-B5R branding. See docs/DANCE8_SERIES.md", ""),
    ("57f86bd2-image.png", "57f86bd2-image.png", "2026-11-13", "MED-01", "DES-01;BRD-01",
     "AIM-B5R x G.A.T.E.S. x Dance8 KIRTLED Skid Row Facility board",
     "Title 'AIM-B5R x G.A.T.E.S. x Dance8, KIRTLED Skid Row Facility: adaptive reuse music-video building for DTLA'. The same building from a lower angle: the mural, STUTTR C.L.O.Y.N.E., KIRTLED, Triadic World and EDO Textile screens, a 'Dance8 live, work, produce' entrance, street number 527, a service bay with a truck and tents along the sidewalk; a Skid Row map pin. The overview names the owner and calls it his adaptive-reuse live-work production building in Skid Row. Panels: Kirtled form into function (Song, Dance, Stage around an AIM-B5R core); a program stack with the owner's residence on L4; 'G.A.T.E.S. compliance'; digital wall content logic; value to Dance8; eight clip families.",
     "CONCEPT", "Names the owner and calls it his building, with his residence on L4: it reads as a real property and should not be shared as drawn. Otherwise as AIMV-105: B5R-33, GOV-30 HOLD, the AIM-B5R core (GOV-15), street number 527 and the Skid Row pin (GOV-16), tents as backdrop, unverified compliance (VIS-05), G.A.T.E.S. as a standard (TRI-13). Owner 13 Nov: regenerate without the street number, tents, AIM-B5R branding and the owner's residence. See docs/DANCE8_SERIES.md", ""),
    # 2026-11-15: the Ocular Director study's four images, checked in docs/DANCE8_OCULAR_DIRECTOR.md
    ("f4812558-image.png", "f4812558-image.png (sent as Dance8_Ocular_Camera_Grid_Keyframe.png)", "2026-11-15", "MED-01", "EDO-02",
     "Dance8 Camera Genome: nine-cell spatial field (keyframe 3 of 5)",
     "Header 'Dance8 / Camera Genome: Stuttr vision, building cameras, Kirtled rhythm', marked 'demonstration, synthetic'. A 3 x 3 grid of camera cells, each labelled 'live set' except the lobby, which has a cyan border and 'priority': a night street with a yellow van, the lobby, a corridor, a dance crowd, the Kirtled studio, a rooftop, a glasses view of the street with an '8th St' sign and a waveform, a Kirtled pattern and a building section (roof, studio, corridor). Caption '03 nine-cell spatial field: one dominant subject, music drives subdivisions, spatial travel remains plausible'; step dots 1 to 5 and a row of beat ticks.",
     "CONCEPT", "Every cell says 'live set' on a board marked synthetic: concept footage is never presented as live (GOV-17); 'set' or 'staged' instead. The '8th St' sign assumes the open Bravado(s) and 8th Street wording (series ledger 8), and the virtual facility uses no real street signage (GOV-16). Stuttr wears dark shield glasses; the approved look has clear gold-rimmed glasses. Text baked into the image (GOV-23). Owner 15 Nov: the name is 8th Street Bravados; the glasses view keeps the approved glasses, with the display added in editing. See docs/DANCE8_OCULAR_DIRECTOR.md", ""),
    ("9400b5fb-image.gif", "9400b5fb-image.gif (sent as Dance8_Ocular_Animated_Camera_Grid.gif)", "2026-11-15", "MED-01", "EDO-02",
     "Dance8 Camera Genome: animated 1 to 3 to 9 to 1 grid (GIF)",
     "60 frames at 150 ms, a 9-second loop in five equal steps: 01 POV / lyric lock (glasses view of the van and the '8th St' sign), 02 three-camera establish (street priority, lobby, corridor), 03 nine-cell spatial field (as AIMV-107), 04 studio priority / recompose (Kirtled studio large, corridor and roof small), 05 one hero reveal (the studio full frame), then back to 01. The cells are crops of the storyboard art and keep its baked timecodes ('[C04] Kirtled Studio 00:22-00:36').",
     "CONCEPT", "The layout changes every 1.8 s on a fixed timer, not on any song's beat (an EDO bar at 94 BPM is about 2.55 s). Otherwise as AIMV-107: 'live set' labels (GOV-17), the '8th St' sign (ledger 8, GOV-16), Stuttr's glasses, baked text (GOV-23). Owner 15 Nov: the name is 8th Street Bravados; the glasses view keeps the approved glasses, with the display added in editing. See docs/DANCE8_OCULAR_DIRECTOR.md", ""),
    ("ce19a08c-image.png", "ce19a08c-image.png (sent as STUTTR_Dance8_Camera_Genome_Storyboard.png)", "2026-11-15", "MED-01", "EDO-01;EDO-02;BRD-01",
     "STUTTR x Dance8 x KIRTLED: The Ocular Director system board",
     "Title 'STUTTR x Dance8 x KIRTLED, The Ocular Director: intelligent music video system', with 'AIM-B5R', 'G.A.T.E.S.' and 'EDO 3's' marks. A close-up of Stuttr in gold-framed shield glasses showing an '8th St' street and a yellow van, an '8' on his cheek. Panels: the core concept (song, space and movement around 'the Dance8 director engine'); key systems; eight view styles (glasses, multicam, vehicle, drone, animator, G.A.T.E.S. pattern, silhouette, architectural); the subdividing grid (establish 1, context 3, expand 9, branch, resolve 1); 'the grid follows how people view a screen' (right to left 'natural scan in many cultures', top to bottom, centre out, bottom up); grid rhythm logic (beat lock, subdivision 1-3-9-27, camera handoff, spatial continuity, focus, 'tempo adaptation: faster cuts at higher BPM', flow); a 'Van on 8th' example labelled 12 bars / 32 seconds in six panels; DO, RA, LA, KA, TI and FREEZE over running figures with bars 1-2, 3-4, 7-6, 9-10, 11-12; an eight-step Dance8 workflow (generate shots with 'Kling, Gemini, live action'); an EDO 3's scale strip from molecule (about 1 nm) to city (about 10 km); nine more styles (split reality, time layers, data rhyme, crowd flow, festival / drone show, vehicle chase, architectural deconstruction, recursive video, interactive release); 'the 8th Street Bravados in action'.",
     "CONCEPT", "AIM-B5R mark on a Dance8 poster (GOV-15). The right-to-left icon's arrows point right, and 'how people view a screen' claims a gaze rule the study's own text withdraws (its sources cover text pages, still images and dashboards, not film). 'Faster cuts at higher BPM' contradicts the study's text. The example says 12 bars / 32 s but its panels run 16 bars at 2 s (120 BPM). Bar labels skip 5-6 and read '7-6', and the move figures are all running strides rather than the six moves (D8-20). 'Gemini' is not in the vendor register. 'The 8th Street Bravados' assumes the open spelling (ledger 8). Stuttr's shield glasses and cheek mark differ from the approved look. The scale strip shows biology: the genome is a design grammar (TRI-04, TRI-13). Vehicle chase and drone shots need controlled conditions and permissions. Text baked in (GOV-23). Owner 15 Nov: the name is 8th Street Bravados; the glasses view keeps the approved glasses, with the display added in editing. See docs/DANCE8_OCULAR_DIRECTOR.md", ""),
    ("efbf5649-image.png", "efbf5649-image.png (sent as STUTTR_Dance8_Ocular_Director_Main_Poster.png)", "2026-11-15", "MED-01", "EDO-01;EDO-02",
     "STUTTR x Dance8 x KIRTLED: The Ocular Director poster (one path, five cameras)",
     "Title 'STUTTR x Dance8 x KIRTLED, The Ocular Director'. Stuttr in shield sunglasses with a gold triangle on the temple and a triangle mark on his cheek, beside a glasses view of the '8th St' street and van; 'adaptive subdividing grid' 1, 3, 9; viewing patterns (right to left 'scan (edit flow)', top to bottom 'read (storrty)', centre out, down up). 'Stuttr movement: one continuous path, multiple cameras': [C01] 8th Street 00:00-00:08, [C02] lobby 00:08-00:16, [C03] corridor 00:16-00:22, [C04] Kirtled studio 00:22-00:36, [C05] rooftop 00:36-00:44 over a 'music / beat (example)' waveform. A floorwork crew; a 'Kirtled pattern' instrument on a pole; 'grid algorithm (music-aware)': lyric lock, beat sync, cell divide, path continuity, focus shift, rhythm flow; a building section (roof, studio, corridor, lobby, street) with a route; Dance8 workflow (song, scene, motion, cameras, grid, render); 'example: 8-beat / 2-bar shot flow' DO, RA, LA, KA, RA, TI, DO, FREEZE; outputs (music video, multicam, immersive, AR / live, virtual production).",
     "CONCEPT", "The instrument is a T, one arm up and two level, each a lattice of about ten triangles: D8-21 is a Y of three equal arms at 120 degrees, each a strip of eight. The 8-beat flow puts a move on every beat, but RA and KA are read within a bar (D8-17) and big motion stays slower than the beat (D8-03): one move per bar. The right-to-left icon's arrows point right; typo 'storrty'. Timecodes are illustrative (44 s, no song). '8th Street' signage (ledger 8, GOV-16). Stuttr's glasses and cheek mark differ from the approved look. Text baked in (GOV-23). Owner 15 Nov: the name is 8th Street Bravados; the glasses view keeps the approved glasses, with the display added in editing. See docs/DANCE8_OCULAR_DIRECTOR.md", ""),
    # 2026-11-17: EDO Fusion six-worlds contact sheets (the four crew cards stay with the owner, D8-22), checked in docs/DANCE8_SERIES.md
    ('a45a3e49-image.png', 'a45a3e49-image.png (sent as C7E71644-0003-4F7A-9A79-E0FCDB609DC0.png)', "2026-11-17", "MED-01", 'EDO-02;DES-01;BRD-01',
     'EDO Fusion: six cinematic worlds, contact sheet 1 (Claude + ChatGPT, six albums)',
     "Header 'AIM-B5R | EDO FUSION | KIRTLED | CLAUDE + ChatGPT, SIX ALBUMS'. Six panels, each with 'Signal, Form, Movement, World': 1 IGUN, The Sound Forge (a man in dark glasses and locs before casters pouring metal and giant bronze heads with beaded crowns); 2 Four Voices, One Frequency (EDO EDO BOY, Edo / Nigeria, rap and percussion; NIKA NIKA, Germany, synth and sequence; MEI MEI, China, erhu and melody; SOL SOL, Mexico, jarana and rhythm); 3 KIRTLED, The Living Instrument (hands on a Y-shaped instrument lit cyan, magenta and gold, '3 arms x 8 triads = 24 triad groups'); 4 Van on 8th, Ocular POV (a glasses lens showing an '8th St' sign and a white van, then 1, 3 and 9 views of street, lobby, stairs and corridors); 5 The Building That Dances (a brick building with a KIRTLED banner reading music, dance, production, residency, community; interiors, a section and an L2 dance-studio plan); 6 Forever EDO, The World Answers (the four before a crowd and a canopy city).",
     "CONCEPT", "'AIM-B5R' on music media (GOV-15); the 'residency' banner and floor plan read as a live-work property (B5R-33). Concept art from a ChatGPT proposal, checked in docs/DANCE8_SERIES.md (EDO Fusion: six worlds). The instrument breaks D8-21 (upper arms splay wider than the stem, each arm a grid two or three rows deep, not one strip of eight); the triangle-of-four-triangles hub mark is not the AIM logo (VIS-11) and resembles a video-game emblem; baked titles and labels (GOV-23); the man in Stuttr's locs and dark glasses is labelled EDO EDO BOY, and the owner keeps them two characters (17 Nov); the 9-view panel shows one person in nine rooms at once; the building and route are fictional sets only (GOV-16)", ""),
    ('ec4c0064-image.png', 'ec4c0064-image.png (sent as 31D3DC30-5751-4ABB-8B46-5A366340ABF2.png)', "2026-11-17", "MED-01", 'EDO-02;DES-01;BRD-01',
     'EDO Fusion: six cinematic worlds, contact sheet 2 (six albums, six music-video worlds)',
     "Header 'AIM-B5R, EDO FUSION | Six albums, six music-video worlds | EDO x German x Chinese x Mexican | Signal, Form, Movement, World'. The same six worlds: the forge ('Edo heritage x metal x rhythm x rap'); the four singers with hand drum, synth, erhu and jarana; KIRTLED 'the fixed triadic system, 3 arms x 8 triads = 24, Signal, Harmony, Movement, Human x Machine x Genome'; Van on 8th with 1 wide (8th St), 3 approach / enter / lobby, 9 inside; the building as 'a living music and movement campus' with lobby, corridor, dance studio and virtual-production rooms and a section; Forever EDO, 'a six-album journey'.",
     "CONCEPT", "'AIM-B5R' on music media (GOV-15); 'Signal, Harmony, Movement' and 'Human x Machine x Genome' attach meanings to the G.A.T.E.S. words (TRI-03, TRI-13). Concept art from a ChatGPT proposal, checked in docs/DANCE8_SERIES.md (EDO Fusion: six worlds). The instrument breaks D8-21 (upper arms splay wider than the stem, each arm a grid two or three rows deep, not one strip of eight); the triangle-of-four-triangles hub mark is not the AIM logo (VIS-11) and resembles a video-game emblem; baked titles and labels (GOV-23); the man in Stuttr's locs and dark glasses is labelled EDO EDO BOY, and the owner keeps them two characters (17 Nov); the 9-view panel shows one person in nine rooms at once; the building and route are fictional sets only (GOV-16)", ""),
    ('ef79199d-image.png', 'ef79199d-image.png (sent as 15E8D1CC-3316-4EE0-9292-138B2A0CCBBA.png)', "2026-11-17", "MED-01", 'EDO-02;DES-01',
     'EDO Fusion: six cinematic worlds, contact sheet 3 (quadrant crew, LIVE POV)',
     "Six panels: the forge ('Edo heritage x metal x rhythm x future'); the four singers in quadrants around a Y emblem, EDO EDO BOY with a microphone; KIRTLED 'the triadic engine of music x movement x pattern', the lower arm a single column of triangles; Van on 8th 'a song in real time', glasses with a 'LIVE POV' badge and a waveform, 1, 3 and 9 views; the building with an 'AIM KIRTLED Creative Campus' banner, an elevation and a section; Forever EDO, 'roots x cultures x people x planet'.",
     "CONCEPT", "'LIVE POV' on concept art (GOV-17). Concept art from a ChatGPT proposal, checked in docs/DANCE8_SERIES.md (EDO Fusion: six worlds). The instrument breaks D8-21 (upper arms splay wider than the stem, each arm a grid two or three rows deep, not one strip of eight); the triangle-of-four-triangles hub mark is not the AIM logo (VIS-11) and resembles a video-game emblem; baked titles and labels (GOV-23); the man in Stuttr's locs and dark glasses is labelled EDO EDO BOY, and the owner keeps them two characters (17 Nov); the 9-view panel shows one person in nine rooms at once; the building and route are fictional sets only (GOV-16)", ""),
    ('96bccada-image.png', '96bccada-image.png (sent as F76A42DD-20FF-4599-94E0-D6FCB59BA765.png)', "2026-11-17", "MED-01", 'EDO-02;DES-01',
     'EDO Fusion: six cinematic worlds, contact sheet 4 (studded arms, square keys)',
     "Six panels: the forge ('Edo craft x rhythm x future'); the four singers labelled by country; KIRTLED 'AIM x EDO x Triadic x Performance', two upper arms of raised triangles and a stem of square keys, '3 arms, 8 triads per arm, 24 triad groups, one living instrument'; Van on 8th 'smart glasses x city x flow' with 1, 3 and 9 views; the building 'heritage x creative campus x live production' with interiors, an elevation and a section; Forever EDO.",
     "CONCEPT", "Square keys on the stem: D8-21 rules out buttons. Concept art from a ChatGPT proposal, checked in docs/DANCE8_SERIES.md (EDO Fusion: six worlds). The instrument breaks D8-21 (upper arms splay wider than the stem, each arm a grid two or three rows deep, not one strip of eight); the triangle-of-four-triangles hub mark is not the AIM logo (VIS-11) and resembles a video-game emblem; baked titles and labels (GOV-23); the man in Stuttr's locs and dark glasses is labelled EDO EDO BOY, and the owner keeps them two characters (17 Nov); the 9-view panel shows one person in nine rooms at once; the building and route are fictional sets only (GOV-16)", ""),
    ('284bd9d0-image.png', '284bd9d0-image.png (sent as 848C6018-E918-4A5E-8F61-21AA3E308A5E.png)', "2026-11-17", "MED-01", 'EDO-02;DES-01',
     "EDO Fusion: six cinematic worlds, contact sheet 5 ('the canonical KIRTLED', KRTLED banner)",
     "Six numbered panels: the forge ('Edo heritage x craft x rap x live production'); the four singers ('Edo percussion x Mexican jarana x Chinese erhu x German synth'); KIRTLED captioned 'the canonical KIRTLED: 3 arms x 8 triads each (24 total)'; Van on 8th 'smart glasses x city flow x 1 to 3 to 9 camera continuity', a triangle mark on the frame; the building with a vertical banner reading 'KRTLED', interiors, a section and stacked floor plates; Forever EDO.",
     "CONCEPT", "Captioned 'canonical' while the drawing does not follow D8-21; the banner misspells Kirtled as 'KRTLED'. Concept art from a ChatGPT proposal, checked in docs/DANCE8_SERIES.md (EDO Fusion: six worlds). The instrument breaks D8-21 (upper arms splay wider than the stem, each arm a grid two or three rows deep, not one strip of eight); the triangle-of-four-triangles hub mark is not the AIM logo (VIS-11) and resembles a video-game emblem; baked titles and labels (GOV-23); the man in Stuttr's locs and dark glasses is labelled EDO EDO BOY, and the owner keeps them two characters (17 Nov); the 9-view panel shows one person in nine rooms at once; the building and route are fictional sets only (GOV-16)", ""),
    ('16cb29ef-image.png', '16cb29ef-image.png (sent as 6642DE59-2D51-45F0-BEFB-2DE745F0B730.png)', "2026-11-17", "MED-01", 'EDO-02;DES-01',
     'EDO Fusion: six cinematic worlds, contact sheet 6 (worlds as albums I to VI)',
     "Six panels captioned as albums: I IGUN ('Edo metal x rhythm x rap'), II Four Voices ('Edo x German x Chinese x Mexican fusion'), III KIRTLED ('triadic play x harmony x movement'), IV Van on 8th ('view x route x action'), V The Building That Dances ('heritage x adaptive reuse x music campus', a 'KIRTLED Creative Campus' banner), VI Forever EDO ('people x culture x planet x next generation'). The instrument's arms carry raised pyramid studs.",
     "CONCEPT", "Numbers the worlds as albums I to VI before the owner's 48-song list (owner 17 Nov: list to follow); studs on the arms (D8-21). Concept art from a ChatGPT proposal, checked in docs/DANCE8_SERIES.md (EDO Fusion: six worlds). The instrument breaks D8-21 (upper arms splay wider than the stem, each arm a grid two or three rows deep, not one strip of eight); the triangle-of-four-triangles hub mark is not the AIM logo (VIS-11) and resembles a video-game emblem; baked titles and labels (GOV-23); the man in Stuttr's locs and dark glasses is labelled EDO EDO BOY, and the owner keeps them two characters (17 Nov); the 9-view panel shows one person in nine rooms at once; the building and route are fictional sets only (GOV-16)", ""),
    # 2026-12-25: AIM-B5R robotics and civic boards (Mover, Aero, OVO), Eon Lab, Sky-Slot, Roseline. The two
    # 'GATES Atlas of Adaptive Intelligence' portfolio mock-ups carry a resume card and stay with the owner.
    ('e69562f0-image.png', 'e69562f0-image.png (sent as 00FD91C8-0FCC-4BC6-9CE4-C4463AA1D9CF.png)', '2026-12-25', 'DES-03', 'SYS-01;EDO-02', 'AIM-B5R Democratic Garden - DTLA adaptive civic commons', "Cream board: tree-shaded plaza render with retrofit planter seating (backs, armrests), freestanding 'EDO-inspired' sun screens, a perimeter slatted pergola with a service alcove and a Mover robot, a stormwater rain garden, low-glare bench lighting with an ambient sensor (heat / soil / footfall). Side panel 'Gates in the garden': no-tech, low-tech and high-tech tiers. Strip: root-safe planter section, seasonal sun and shade, removable timber module on a mover, three use configurations (daily rest, social table, clear path).", 'CONCEPT', "Ambient footfall sensing in a public space needs a written data policy (GOV-29: buildings and outcomes, never people). Robot names Mover, Aero and OVO are not agreed IDs (ROB-02). Screen pattern is a generic star lattice: an 'EDO' label needs Edo/Benin sourcing (GOV-21). Sensor and mover are concepts; no site is identified", ''),
    ('a331f4c3-image.png', 'a331f4c3-image.png (sent as 31066B07-055F-44AD-908C-AB223AF50473.png)', '2026-12-25', 'LET-01', 'SYS-01;DES-03', 'Eon Lab G.A.T.E.S. - Twentynine Palms research and test compound', 'Cutaway axonometric of a fenced desert compound: solar roof, pergola, lab with four cells (mover testing, OVO tool exchange, aero drone and sensor workbench, material bank and dry-fit construction), charging and service bay, protected living area, xeriscape courtyard, outdoor drone landing pad. Side panels: sun and shading, passive section, EDO screen detail, a five-stage evidence framework (Genome, AIM, Triadic, EDO, System). Strip: blank evidence fields for cycle time, energy per task, recovered material and safe stop.', 'CONCEPT', 'Drone landing pad and test zone on the 0.26-acre site conflict with LET-03 (rover and drone testing needs a larger site); program must fit the LET-03 envelope. Evidence fields are blank (correct: no invented metrics, MOB-08). Charging bay needs supervised lithium charging (ROB-04). Robot names Mover, Aero and OVO are not agreed IDs (ROB-02)', ''),
    ('43840760-image.png', '43840760-image.png (sent as 9C266B81-7F23-444B-B20A-E5AE6188FD45.png)', '2026-12-25', 'DES-01', 'SYS-01', 'AIM-B5R Urban Mining - circular adaptive reuse for DTLA multifamily', 'Cutaway of a brick multifamily building keeping its load-bearing brick, beams and columns; an unoccupied authorized renovation floor where OVO scans a detached cabinet panel, a worker inspects it, and a Mover carries a cargo bin to a material bank. Panels: keep / repair / reuse decision before removal, reversible dry-fit cabinet or bench, recovered timber, metal and glass, material passports (source, condition, reuse). Strip: identify, approve (human review), recover, reuse.', 'CONCEPT', 'Older DTLA fabric needs a lead and asbestos survey by lab sampling before removal (ROB-08). Human approval before removal is shown (good). Robot names Mover, Aero and OVO are not agreed IDs (ROB-02)', ''),
    ('97ced688-image.png', '97ced688-image.png (sent as ACC78D76-5FDF-468A-9069-7D7ED75E5985.png)', '2026-12-25', 'SYS-01', 'DES-01', 'AIM Aero inspection dock - rooftop drone bay on DTLA multifamily', 'Rooftop maintenance bay under a solar-shaded pergola with a bronze perforated screen, technicians, a quad drone, a separate launch and landing pad, planted roof zones, DTLA skyline. Panels: roof condition survey path, exploded drone with removable battery and RGB, thermal and mapping sensor pods, facade condition survey (RGB and qualitative thermal). Strip: disarm and exchange, check and launch, inspect and return.', 'CONCEPT', 'Facade thermal and visual surveys must not capture residents or into occupied units (ROB-04, GOV-29); flights need Part 107 operations and local permissions. Aero = exterior drone, maps to EDO-DX (ROB-02, ROB-08)', ''),
    ('69bcf9a5-image.png', '69bcf9a5-image.png (sent as 967A99CA-777C-4D06-A19C-4ED7D3131D66.png)', '2026-12-25', 'SYS-01', 'DES-01', 'AIM-B5R Mobility Fabric - robot service route through an SRO loft building', "Section through a five-storey brick 'SRO Lofts' building: passive screens, retained building, a service route from a street-level dock through an elevator to every floor and a roof drone dock, residents in units, a clear public path with a wheelchair user. Insets: pod transfer at a counter, elevator handoff, roof dock. Strip: carrying boxes upstairs versus a Mover in the elevator, then Mover, Aero and OVO line drawings.", 'CONCEPT', 'Elevator handoff needs approved elevator actuation (ROB-04). The building is generic and must not be, or be read as, a real managed property (GOV-16). Residents are drawn inside units; keep any real version to model interiors (B5R-48). Robot names Mover, Aero and OVO are not agreed IDs (ROB-02)', ''),
    ('544ca96f-image.png', '544ca96f-image.png (sent as 358B6EDA-A0CF-40AD-827C-76898700978A.png)', '2026-12-25', 'SYS-01', 'DES-03;EDO-02', 'AIM-B5R Flex Courtyard - passive modules and a shared mover', 'Courtyard under a patterned timber pergola beside a retained brick mural wall: a Mover sliding under a passive bench module, a drone overhead, OVO near a locked service alcove that stores modules. Three states: daily seating, market mode, clear court. Details: passive module, pergola section, floor interface, alcove section. Strip: align and slide under, raise, transport, lower and withdraw, all while unoccupied.', 'CONCEPT', 'Module moves are shown unoccupied (good); keep an occupancy check and local stop (ROB-04). A drone over a public courtyard needs a separate flight safety case. Robot names Mover, Aero and OVO are not agreed IDs (ROB-02)', ''),
    ('e53ea8ac-image.png', 'e53ea8ac-image.png (sent as 36C2B350-CD7E-4AC6-9DCF-635602FADAEE.png)', '2026-12-25', 'SYS-01', '', 'AIM OVO service core - egg-bodied service robot', 'Exploded OVO: egg shell, sensor band, two detachable arm modules, gripper and visual-inspection end tools, three battery cartridges (primary A and B, reserve C), a four-wheel base. Insets: OVO replacing a filter in a service alcove, at a tool dock, triple power bay, stable base, an SRO apartment sectional axonometric, and the Mover / Aero / OVO family.', 'CONCEPT', 'OVO has no agreed robot ID (ROB-02); closest classes are EDO-I or research EDO-H. Battery swapping and charging need supervision (ROB-04). Arms near people need a safety case per phenotype (ROB-01)', ''),
    ('9b20c869-image.jpg', '9b20c869-image.jpg (sent as IMG_2840.jpeg)', '2026-12-25', 'SYS-01', '', 'OVO anatomy - phone screenshot of a ChatGPT diagram', "Phone screenshot (6:04) of a ChatGPT reply: a labelled OVO diagram (protective egg shell, Ocular perception band, detachable limb sockets, articulated arms, triple battery cartridges A/B/C, stable mobile base, interchangeable end effectors) and the start of 'why the egg shape makes sense'.", 'CONCEPT', 'Screenshot of a chat reply, not a design drawing; claims are not engineering (MOB-02)', ''),
    ('051ab03e-image.png', '051ab03e-image.png (sent as 3349BFCF-FAAF-43D6-9A29-80C309F52115.png)', '2026-12-25', 'FUT-01', 'DES-01;DES-03', 'AIM-B5R Sky-Slot concept study - twin towers over a sunken street', 'Portrait render: two mid-rise towers with timber and perforated screens, planted terraces and music floors, linked by upper public commons over a sunken bike-lane street with angled daylight reflectors; a cargo drone dock, service dock with small delivery robots, and a roof pad with a passenger air vehicle. Section below with sun rays; icons: adaptive retrofit, solar access, selective shading, wind, modular grid, active music floors, design studios, water collection, PV pergola, cargo drone dock, future air-mobility pad, weather sensing.', 'CONCEPT', 'Passenger air-mobility pad implies no approval for human flight (MOB-05); cargo drone dock needs its own case. Concept render: no site, zoning or dimension facts (B5R-52 rule)', ''),
    ('49d59b47-image.png', '49d59b47-image.png (sent as 54E84E4F-5D65-4906-847F-E93F7C4688E6.png)', '2026-12-25', 'DES-03', '', 'Roseline retractable civic bay - Colorado Boulevard, Pasadena', "Board: event and everyday renders of a linear grandstand with triangulated timber frames and folded fabric canopies along Colorado Blvd in front of a 'Pasadena City College' building, a Metro 267 sign, mountains. Module overview, control and safety icons (emergency stop, manual recovery, obstruction detection, occupancy sensor, mechanical lock, drainage, weather, maintenance). Sequence: event, clear, fold and retract, lock; no motion while occupied. Accessible platforms, resource pods. 'Concept study - engineering required'.", 'CONCEPT', "Uses Pasadena City College's name and building: institutional names and marks need written permission before public use (GOV-16 if it applies). Public-right-of-way structure needs city encroachment and event permits; 'engineering required' label kept. Name near Rose Parade marks: check before public use", ''),
    ('6eff7a09-image.png', '6eff7a09-image.png (sent as 8AB2AF61-03F9-443E-AC45-E244AFB02821.png)', '2026-12-25', 'DES-03', '', 'Roseline reversible event infrastructure - exploded bay and parade section', "Board: exploded axonometric of one repeatable bay (segmented retractable membrane, canopy cassette, utility spine, gutter to planter, triadic frame of twin struts and a diagonal tie, guardrails, detachable bleachers, accessible platform, reversible ballast anchors); operation sequence normal street, install, parade, wind / strike; parade-condition section with PCC frontage, pedestrian path, bleachers, clear curb line; lock and utility interface; resource pods. 'Concept study - engineering required'.", 'CONCEPT', "'PCC' signage on the frontage: same permission point as the companion board. Wind strike and anchoring are concepts pending engineering", ''),
    ('8936efae-image.png', '8936efae-image.png (sent as 433AA1A6-2FED-4C5C-BF6C-EFE71A3B412F.png)', '2026-12-25', 'FUT-01', 'DES-01', 'G.A.T.E.S. Sky-Slot - vertical civic commons', "Section-perspective of the Sky-Slot street: upper commons, public lift and stairs, daylight reflectors, floors of studios, dance and music rooms behind perforated screens, a 'G.A.T.E.S. Creative Commons' sign, service dock with delivery robots, roof drone pad. Strip: Ocular street view, sun section, reflector detail, and a loop sensor, model, human approval, act, measure.", 'CONCEPT', "Sign reads 'Cartive' (typo for Creative) on the main render. Ocular here is street-scale concept, not occupant tracking (GOV-29). Concept render: no site facts", ''),
    ('553f4f0d-image.png', '553f4f0d-image.png (sent as A63C3260-4AA2-4995-B7BD-B3E7F729E198.png)', '2026-12-25', 'DES-03', '', 'G.A.T.E.S. Roseline - reversible linear civic street system (street perspective)', "Golden-hour street perspective along Colorado Blvd: the deployed grandstand with fabric canopies, wheelchair seating, staff, a 'Pasadena City College' building and branded panel with tickets, water refill, sanitation, first aid and quiet bay, a Metro 267 sign, a small delivery robot, mountains.", 'CONCEPT', 'Pasadena City College name and logo-like panel: permission needed before public use. Delivery robot on a public sidewalk needs local rules', ''),
    ('366fbf0d-image.png', '366fbf0d-image.png (sent as 3C4C6144-5652-4B18-B810-1F1A9B3DCEE7.png)', '2026-12-25', 'FUT-01', '', 'G.A.T.E.S. Sky-Slot - street-level perspective under the reflectors', "Portrait view down the sunken street beneath angled concrete daylight reflectors and coffered decks, glass towers beyond; bike lanes, planters, timber benches, a wheelchair user, perforated screens, a 'G.A.T.E.S. Creative Commons' sign, a guitarist in a studio.", 'CONCEPT', 'Concept render: no site, structure or daylight performance facts', ''),
    # 2026-12-25 (second batch): four AIM-B5R digital-twin plates (building, democratic space, Eon Lab, district).
    ('50375ae3-image.png', '50375ae3-image.png (sent as A60A8264-37D4-45DC-A28A-A9146A8D8AA2.png)', '2026-12-25', 'OPS-05', 'SYS-01;DES-01', 'AIM-B5R Building Intelligence LOD 2 to 3 - SRO adaptive retrofit twin', "Cutaway of a brick 'SRO Lofts' building with twin overlays: cyan identity and geometry, amber thermal envelope, green accessible route through lift and stairs, violet dashed studio conversion simulation, a red 'simulated issue (thermal bridge)' marker, service core and service bay with OVO and Mover, roof Aero dock. Asset record WP-3F-07: status unverified, material proposed, source concept model, timestamp not captured. Strip: privacy-masked visual and thermal condition comparison, AIModular reclaimed cabinet with material passport, G.A.T.E.S. five-step workflow. Banner: concept / simulated data, not live.", 'CONCEPT', "Labelled as simulated and unverified throughout (good, GOV-01/17). Thermal room image: keep to vacant or model units (GOV-29, B5R-48). Building is generic, not a managed property (GOV-16). 'Actual hazard' legend colour is used for a simulated issue; simulated and confirmed hazards need different symbols", ''),
    ('9d8af8fc-image.png', '9d8af8fc-image.png (sent as 549E26E0-91B7-49D1-AB61-EEDFF5C24695.png)', '2026-12-25', 'OPS-05', 'DES-03', 'AIM-B5R Democratic Space Twin - human scale and temporal state', "Democratic Garden render with twin tags: Tree_01 and Bench_03 (existing assets), sun and shade zone, accessible route, rain garden, locked service alcove with a Mover. Bench module card: occupied unknown, configuration daily rest, action HOLD. Layer legend and a scenario time scrubber (baseline, daily, event, restore). Insets: Flex Court alternate layout (simulation) and Pasadena Roseline event and everyday, with 'manual approval + verified clear'.", 'CONCEPT', "'Occupied: unknown' with action HOLD is the right default (ROB-04). Roseline inset shows Pasadena City College's name (permission needed). Ambient occupancy must stay counts, never people (GOV-29)", ''),
    ('8327b2fe-image.png', '8327b2fe-image.png (sent as C15A8A0E-26C8-403D-91AE-701EAAB19ED7.png)', '2026-12-25', 'LET-01', 'SYS-01;OPS-05', 'AIM-B5R Eon Lab Digital Twin - robotics, validated action', "Eon Lab axonometric with twin overlays: MVR-01 in the mover test bay with a simulated purple route, OVO-01 at the tool exchange, AERO-01 on an outside landing pad, segregated empty test cell, fenced test zone. Panels: Ocular memory, perception, reasoning, resilience; provenance local (offline-capable) and remote; task 'move empty bench' with plan simulated, authorization pending, command disabled; key components OVO, battery cartridges A/B/C, Aero (quad ducted rotor), Mover. Strip: identify passive module, virtual route, supervised dry run with a technician in a safe zone, verify and log. G.A.T.E.S. five-stage workflow; local fallback.", 'CONCEPT', 'Command disabled and authorization pending is correct (ROB-04, ROB-06). Aero landing and drone testing on the 0.26-acre site still conflict with LET-03. Unit tags MVR-01, OVO-01, AERO-01 are fiction; agreed IDs are EDO-MV, EDO-OV, EDO-AE (ROB-10)', ''),
    ('a43ab2a5-image.png', 'a43ab2a5-image.png (sent as 43838136-4B5F-46E4-9C94-766E5AC19941.png)', '2026-12-25', 'OPS-05', 'FUT-01;DES-01', 'AIM-B5R District Intelligence LOD 0 to 1 - DTLA district twin', "DTLA skyline render with twin overlays: Sky-Slot towers, an 'existing SRO (historic, surveyed)', building section LOD 1, violet proposed adaptive-reuse volume, solar exposure on a roof, public garden, accessible shaded walk, transit stop. Layer toggles (parcels, access, climate on; utilities unknown and housing/capex off). Strip: parcel and sidewalk network, Sky-Slot existing versus proposed shading and connectivity, drill-down district to asset to space. Footer: proposed designs simulated; surveyed geometry indicative only.", 'CONCEPT', "Labels 'surveyed' and 'surveyed geometry' contradict the footer (indicative only, not a verified survey): relabel 'modelled (indicative)' (GOV-01). No parcel or zoning facts (B5R-52 rule)", ''),
]
ADDED_DUPLICATES = {  # duplicate upload name -> the upload it duplicates (byte-identical)
    "89f99d7e-AIM_B5R_Report_and_Designs.zip: AIM_B5R_Design_Concepts.png": "1f78c4ac-image.png",
}

NEW_CONCEPTS = [
    # same columns as the owner's register
    dict(concept_id="LET-01", concept_title="L.E.T. Homes & Operations", collection="Concept",
         visual_subjects="Desert/snow/valley/mobile nodes, Airbnb operations cycle, guest journey, turnover, portfolio dashboard",
         documentation_requirement="Site context, STR rules per jurisdiction, actual vs illustrative metrics, owner approval",
         verification_warning="Dashboard numbers are illustrative, not track record", priority="Priority 2"),
    dict(concept_id="WEAR-01", concept_title="AIM Seamless Threads (wearables)", collection="Concept",
         visual_subjects="Adaptive apparel lines, pets, droid augmentation, fabrication engine, body-to-surface workflow",
         documentation_requirement="Material reality vs aspiration; medical/health claims; body-data privacy",
         verification_warning="Outside AIM-B5R scope; no medical or performance claim is validated", priority="Archive"),
    dict(concept_id="MED-01", concept_title="Stuttr / Dance8 Media References", collection="Brand",
         visual_subjects="Stuttr crew scenes, performance wardrobe",
         documentation_requirement="Fictional characters only; AI disclosure; reference-set IDs for Dance8",
         verification_warning="Outside AIM-B5R scope; media reference only", priority="Archive"),
]


def dims(path):
    """Width and height of a PNG, JPEG or GIF."""
    with open(path, "rb") as f:
        data = f.read()
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", data[16:24])
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return struct.unpack("<HH", data[6:10])
    if data[:2] == b"\xff\xd8":
        i = 2
        while i < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return w, h
            i += 2 + struct.unpack(">H", data[i + 2:i + 4])[0]
    raise ValueError(f"{path}: not a PNG or JPEG")


def added_row(n, entry, uploads):
    src, upload, received, concept, cross, title, shows, tech, flags, derivative = entry
    path = os.path.join(uploads, src)
    sha = hashlib.sha256(open(path, "rb").read()).hexdigest()
    w, h = dims(path)
    aid = f"AIMV-{n:03d}"
    ext = os.path.splitext(src)[1].lower()
    return dict(
        image_id=aid, concept_id=concept, cross_tags=cross, title=title, visible_content=shows,
        technical_status="REQUIRES_VALIDATION" if tech == "EVIDENCE_SCREENSHOT" else "CONCEPT",
        evidence_maturity="provisional (official portal screenshot)" if tech == "EVIDENCE_SCREENSHOT" else "concept",
        release_state="TAGGED", flags=flags, derivative_of=derivative,
        duplicates=";".join(d for d, o in ADDED_DUPLICATES.items() if o == upload),
        archive_filename=f"{aid}_{concept}{ext}",
        upload_filename=upload, sha256=sha, width=w, height=h,
        bytes=os.path.getsize(path), received_date=received,
        owner="Daniel Ebuehi", reviewer="", approval_date="",
    )


def append(uploads, out):
    """Adds the ADDED images not yet in the committed register, keeping every row already there."""
    reg = os.path.join(out, "image_register.csv")
    with open(reg, newline="") as f:
        rows = list(csv.DictReader(f))
    fields = list(rows[0].keys())
    have = {r["sha256"] for r in rows}
    have_upload = {r["upload_filename"] for r in rows}
    added = 0
    for entry in ADDED:
        if entry[1] in have_upload:  # already registered; its file need not be in this uploads folder
            continue
        row = added_row(len(rows) + 1, entry, uploads)
        if row["sha256"] in have:
            continue
        rows.append(row)
        have.add(row["sha256"])
        added += 1
    with open(reg, "w", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=fields, lineterminator="\n")  # the committed register uses LF
        wr.writeheader()
        wr.writerows(rows)
    exc = os.path.join(out, "excluded_uploads.csv")
    with open(exc, newline="") as f:
        known = {r[0] for r in csv.reader(f)}
    with open(exc, "a", newline="") as f:
        wr = csv.writer(f, lineterminator="\n")
        for d, o in ADDED_DUPLICATES.items():
            if d not in known:
                wr.writerow([d, f"byte-identical duplicate of {o}"])
    print(added, "images added;", len(rows), "indexed")


def main():
    os.makedirs(OUT, exist_ok=True)
    rows = []
    for n, (uid, received, concept, cross, title, shows, tech, flags) in enumerate(IMAGES, start=1):
        src = os.path.join(UPLOADS, f"{uid}-image.png")
        sha = hashlib.sha256(open(src, "rb").read()).hexdigest()
        w, h = dims(src)
        aid = f"AIMV-{n:03d}"
        rows.append(dict(
            image_id=aid, concept_id=concept, cross_tags=cross, title=title, visible_content=shows,
            technical_status="REQUIRES_VALIDATION" if tech == "EVIDENCE_SCREENSHOT" else "CONCEPT",
            evidence_maturity="provisional (official portal screenshot)" if tech == "EVIDENCE_SCREENSHOT" else "concept",
            release_state="TAGGED", flags=flags,
            derivative_of=("FUT-01 posters: " + ", ".join(r for r in []) ) if False else (DERIVATIVES.get(uid, "")),
            duplicates=";".join(f"{d}-image.png" for d, o in DUPLICATES.items() if o == uid),
            archive_filename=f"{aid}_{concept}.png",
            upload_filename=f"{uid}-image.png", sha256=sha, width=w, height=h,
            bytes=os.path.getsize(src), received_date=received,
            owner="Daniel Ebuehi", reviewer="", approval_date="",
        ))
    for entry in ADDED:
        rows.append(added_row(len(rows) + 1, entry, UPLOADS))
    fields = list(rows[0].keys())
    with open(os.path.join(OUT, "image_register.csv"), "w", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=fields)
        wr.writeheader()
        wr.writerows(rows)
    with open(os.path.join(OUT, "excluded_uploads.csv"), "w", newline="") as f:
        wr = csv.writer(f)
        wr.writerow(["upload_filename", "reason"])
        for uid, why in EXCLUDED.items():
            wr.writerow([f"{uid}-image.png", why])
        for d, o in DUPLICATES.items():
            wr.writerow([f"{d}-image.png", f"byte-identical duplicate of {o}-image.png"])
        for d, o in ADDED_DUPLICATES.items():
            wr.writerow([d, f"byte-identical duplicate of {o}"])
    json.dump(dict(images=rows, new_concepts=NEW_CONCEPTS), open(os.path.join(OUT, "inventory.json"), "w"), indent=2)
    print(len(rows), "images indexed")


if __name__ == "__main__":
    append(UPLOADS, OUT) if APPEND else main()
