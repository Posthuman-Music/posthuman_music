<script>
  const backgroundWave = (node) => {
    const canvas = node;
    const ctx = canvas.getContext("2d");

    const HOLE_RECT_WIDTH_PX = 0;
    const HOLE_RECT_HEIGHT_PX = 0;
    const WAVE_SPEED = 0.1; //originally was 0.38
    const TAPE_SCROLL_SPEED = 0.2;
    const TEXT_UPDATE_MS = 1000;
    const REPLACE_CHAR = ":";
    const MOUSE_WARP = 0.05;
    const RANDOMIZE_ON_RELOAD = true;
    const MAX_COLS = 500;
    const MAX_ROWS = 420;
    const FONT_FAMILY =
      'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

    const perf = {
      maxDpr: 2,
      densityScale: 1,
      targetFrameMs: 0,
      textUpdateMs: TEXT_UPDATE_MS,
      mouseUpdateMs: 30,
    };

    let W = 0;
    let H = 0;
    let DPR = 1;
    let fontSize = 14;
    let lineHeight = 16;
    let cellW = 8;
    let cellH = 16;
    let cols = 0;
    let rows = 0;
    let textUpdateMs = TEXT_UPDATE_MS;

    const RAMP = " .:-=+*#%@";
    let baseColor = "rgba(230,240,255,0.28)";
    let semColor = "rgba(230,240,255,0.78)";
    let bgColor = "#0b0f14";

    const PHRASES = [
      "posthuman music",
      "music philosophy x AI x blockchain",
      "assemblage theory in musical practice",
      "critical creativity reconsidered",
      "agency redistributed",
      "authorship reconfigured",
      "ontology of the artwork",
      "nature of musical works",
      "human-nonhuman collaboration",
      "practice-based research",
      "composer-researchers in the core team",
      "new conceptual frameworks",
      "emerging creative practices",
      "bridging theory and practice",
      "taxonomies for human-AI collaboration",
      "creative potential of blockchain",
      "smart contracts as creative material",
      "ethical discourse on posthuman creativity",
      "aesthetic discourse on posthuman creativity",
      "decentralized notions of ownership",
      "decentralized notions of authorship",
      "decentralized creative agency",
      "novel posthuman musical expression",
      "analysis + experimental prototyping",
      "digital media frameworks",
      "innovative compositional tools",
      "smart contracts in music",
      "experimental Creative Lab",
      "new works and prototypes",
      "digital performances",
      "NFTs and on-chain artifacts",
      "experimental toolkits",
      "four research strands",
      "RS1: ontological consequences",
      "RS2: media frameworks",
      "RS3: compositional tools",
      "RS4: Creative Lab experiments",
      "frameworks that travel",
      "tools as arguments",
      "human-AI co-creation",
      "distributed creativity",
      "distributed agency",
      "distributed authorship",
      "rethinking ownership",
      "rethinking the work concept",
      "infrastructures as compositional spaces",
      "composing with protocols",
      "music research at the frontier",
      "Agency (human, non-­ human, posthuman)",
      "Artificial Intelligence (AI)",
      "Cybernetics",
      "Decentralized Creative Networks",
      "Decentralized Music",
      "Digital Humanities",
      "Digital Scarcity",
      "Distributed Database",
      "Double-­ spending problem",
      "Eco-­ friendly Consensus Methods (Proof of Stake):",
      "Fractional Ownership",
      "Generative Art",
      "Hyperobjects",
      "Hypermusic",
      "Interoperability",
      "Intra-­ actions",
      "Large Language Model (LLM)",
      "Metastability (Simondon)",
      "Non-­ Fungible Tokens (NFTs):",
      "On-­ Chain / Off-­ Chain",
      "Ontogenesis (Simondon)",
      "Partial-­ Scores",
      "Performative Transactions",
      "Proof of Creative Contribution (PoCC)",
      "Set Theory",
      "Smart Contracts",
      "Transduction (Simondon)",
      "Transindividual (Simondon)",
      "Transformational Theory",
      "Virtual / Actual (Deleuze)",
      "Web3",
      "Artistic Research in Music",
      "How do posthumanist perspectives transform ideas of agency and creativity?",
      "What does assemblage theory reveal about musical works in the digital age?",
      "Which IP regimes are disrupted by AI/blockchain art projects?",
      "What methods are needed to analyze posthuman agential assemblages?",
      "How might tactical uses of AI and blockchain reshape governance?",
      "How can musical works be deconstructed and reassembled for new media?",
      "What new methodologies emerge when composers design AI systems?",
      "What are the ethical and aesthetic implications of shared agency?",
      "What ethical and aesthetic frameworks are needed for hybrid human–nonhuman musical practices today?",
      "musical works as virtual entities",
      "material and immaterial constitutive parts",
      "scores as distributed objects",
      "manuscripts, sketches, annotated copies",
      "multiple versions and transcriptions",
      "performances as constitutive particles",
      "recordings as constitutive particles",
      "musical value and economic value",
      "aesthetic judgment as a constitutive force",
      "performative interpretations",
      "musicological interpretations",
      "sociopolitical and historical context",
      "personal meaning and symbolic aura",
      "particles with concrete functions",
      "cognitive and sensual perception",
      "dynamic entities made of particles",
      "constant negotiation of musical particles",
      "recombination into ever-new arrangements",
      "locatable, identifiable, codable components",
      "networks of connections make works legible",
      "connectors and actants",
      "expression through networks",
      "communication through connected particles",
      "assemblage as a work model",
      "fluid work concept",
      "dynamic approach to musical ontology",
      "structure and contingency intertwined",
      "organization and chance",
      "form and intensity",
      "historical formation of musical works",
      "transmission over time",
      "fragmentarity of materials, processes, outcomes",
      "multiplicity as a core condition",
      "distributed music consumption",
      "online streaming as a mediator",
      "self-publishing in music",
      "immediate feedback loops",
      "global dissemination of musical particles",
      "generative AI as a cultural infrastructure",
      "from information scarcity to abundance",
      "primacy of interactions and processes",
      "primacy of networks",
      "hybrid digital-analogue continuum",
      "melting actual and virtual realities",
      "analogue and digital modes of existence",
      "data provenance in musical practice",
      "authenticity as a network effect",
      "ownership as a relational construct",
      "value as a negotiated assemblage property",
      "agency across human and nonhuman actants",
      "posthuman agency in musical ecosystems",
      "emerging constraints and possibilities",
      "new modes of conceptualizing music",
      "technologically equivalent medium",
      "platforms for interconnected musical particles",
      "holistic appreciation of musical constituents",
      "encoding connections between tangible and intangible",
      "scores, performances, interpretations, cultural contexts",
      "blockchain as an artistic medium candidate",
      "decentralized yet transparent encoding",
      "underexplored artistic potential of blockchain",
      "blockchain beyond cryptocurrencies",
      "secure transparent shared ledger",
      "blocks cryptographically linked",
      "chronological data structures",
      "distributed validation without central authority",
      "intermediary-free transaction logic",
      "blockchain in supply chain and healthcare",
      "verifying critical information",
      "smart contracts enabling digital assets",
      "2013 and the rise of smart contracts",
      "digital assets: audio video text",
      "NFTs for authentication",
      "NFTs for identity tracking",
      "NFTs for ownership tracking",
      "tokenized provenance",
      "tokenized authenticity",
      "Blockchain 1.0 cryptocurrencies",
      "Blockchain 2.0 smart contract platforms",
      "Blockchain 3.0 proof of stake",
      "eco-friendly consensus methods",
      "proof of stake and sustainability",
      "integration with AI, IoT, big data, cloud",
      "non-financial uses of blockchain",
      "automation integrating physical and virtual worlds",
      "institutional recognition of disruptive technologies",
      "AI and blockchain shaping future economies",
      "EU blockchain partnership and expertise sharing",
      "creative industries and emerging technologies",
      "artistic consequences of blockchain",
      "ontological implications of blockchain for music",
      "creative implications beyond royalties",
      "blockchain and the work concept",
      "artworks as processes unfolding",
      "code as a compositional substrate",
      "artists engaging with technical implications",
      "artists engaging with social implications",
      "artists engaging with aesthetic implications",
      "greater access to blockchain domain knowledge",
      "tutorial culture for non-coders",
      "blockchain accessibility for artists",
      "artists positioning in new technical landscapes",
      "new tools and new outputs",
      "posthuman agency beyond intentionality",
      "actants co-constituting a common world",
      "code outputs as living things",
      "recalibrating agency through artistic experiments",
      "responsibility to shape future infrastructures",
      "field participation in technical horizons",
      "artists shaping blockchain networks",
      "groundbreaking blockchain art projects",
      "Damien Hirst The Currency",
      "Banksy tokenized interventions",
      "Imogen Heap and blockchain music",
      "Holly Herndon and rights infrastructures",
      "voice synthesis and decentralized rights",
      "scarcity enforced in digital artifacts",
      "agency embedded in musical objects",
      "new roles and responsibilities in creation",
      "music composition performance analysis synthesis",
      "museums adopting blockchain collections",
      "LaCollection and institutional tokenization",
      "Uffizi and blockchain experiments",
      "Hirshhorn and digital collections",
      "ICA Los Angeles and blockchain",
      "Santa Casa da Misericórdia Lisbon",
      "Serpentine and generative NFT discourse",
      "Tezos and Art Basel collaborations",
      "on-chain collections as cultural infrastructure",
      "research gaps in blockchain-for-arts",
      "beyond payments and rights management",
      "beyond financial and political narratives",
      "creative opportunities in decentralized computing",
      "values: economic societal aesthetic",
      "market volatility and cultural value",
      "global south participation",
      "power dynamics in web3 music",
      "environmental dimensions of web3",
      "centralization trends inside decentralized systems",
      "decentralization as a contested claim",
      "uniqueness and authenticity under scrutiny",
      "NFT authenticity as a sociotechnical question",
      "historical parallels: Xanadu imaginaries",
      "new directions for digital content distribution",
      "innovation labs for museums",
      "fractional ownership in cultural sectors",
      "blockchain-powered tickets and access",
      "philanthropy and patronage via tokens",
      "Hic et Nunc and low-cost minting cultures",
      "community-driven initiatives on Tezos",
      "inclusivity and generosity as network norms",
      "curation DAOs in arts institutions",
      "House of Electronic Arts Basel DAO",
      "DAOs as creative governance tools",
      "tokens reshaping creative sector dynamics",
      "you can’t knock the hustle in token culture",
      "creative distribution via DAOs",
      "interoperability across virtual platforms",
      "virtual environments for decentralized music",
      "metaverse musicking and shared spaces",
      "breaking the fifth wall",
      "audiences as active participants",
      "immersive experiences and distributed agency",
      "transparent infrastructures for audience ownership",
      "partial-scores as emergent notation objects",
      "notation as an assembly component",
      "interpretive space as a design variable",
      "bridging digital and physical realms",
      "spectra interaction for generating notation",
      "participatory musical milieus",
      "differential ontology in notated systems",
      "transindividual collaboration via infrastructure",
      "decentralized musicking practices",
      "electroacoustic practices and web3",
      "live coding and decentralized contributions",
      "egalitarian and sustainable creative practices",
      "community-driven music production models",
      "hierarchies reworked through decentralized tools",
      "artists and audiences co-producing value",
      "assemblage thinking for blockchain-era music",
      "hypermusic as an expansive frame",
      "constellations of components in motion",
      "works as constellations of relationships",
      "origins contexts uses as linked particles",
      "redefining musical entities on-chain",
      "experimental approaches as infrastructure",
      "what counts as music in decentralized contexts?",
      "which entities do we agree to call music?",
      "how do networks sustain musical identity?",
      "how do particles gain meaning through connections?",
      "how does provenance shape aesthetic judgment?",
      "how does authenticity circulate in digital assemblages?",
      "how does ownership alter interpretation and value?",
      "how does information abundance reshape the work?",
      "how do smart contracts reframe creative processes?",
      "how can blockchain encode musical assemblages?",
      "how can NFTs index versions and transmission?",
      "how do artists prototype new blockchain media?",
      "how do museums curate on-chain collections?",
      "how do DAOs reshape cultural governance?",
      "how do audiences gain agency in immersive systems?",
      "how does interoperability enable collective creation?",
      "what is the ontology of a tokenized musical artifact?",
      "what is a musical work when parts are recombinable?",
      "what is a work without centralized mediators?",
      "what is a score as a networked object?",
      "what is authorship across actants and connectors?",
      "what is value across material and immaterial layers?",
      "what kinds of musical particles belong on-chain?",
      "which musical constituents resist encoding?",
      "which creative practices emerge from provenance tooling?",
      "which institutional actors shape web3 aesthetics?",
      "which forms of scarcity matter for music?",
      "which forms of authenticity matter for music?",
      "artistic research at the edge of infrastructures",
      "forward-looking blockchain for music",
      "new media for generation and distribution",
      "experimental modes of expression via code",
      "music as a network of negotiable particles",
      "music as interconnected materialities",
      "music as interconnected immaterialities",
      "assemblage analysis + creative prototyping",
      "infrastructural methods for music ontology",
      "blockchain as a medium for musical relations",
      "smart contracts as compositional connectors",
      "NFTs as identity anchors for musical objects",
      "transparent ledgers for cultural memory",
      "decentralized registries for musical versions",
      "chronologies of creative contribution",
      "from work concept to assemblage concept",
      "from centralized mediators to distributed networks",
      "from fixed objects to recombinable constellations",
      "musical works as virtual entities",
      "material and immaterial constitutive parts",
      "scores manuscripts sketches performances recordings",
      "symbolic aura and personal meaning",
      "particles and connectors of a musical work",
      "music as a network of actants",
      "musical assemblages and fluid work identity",
      "historical formation and transmission over time",
      "from information scarcity to information abundance",
      "music in a hybrid digital-analogue continuum",
      "data provenance in musical practice",
      "authenticity ownership and value in digital music",
      "blockchain as a technologically-equivalent medium for music",
      "decentralised yet transparent encoding of musical networks",
      "blockchain beyond finance for artistic practice",
      "secure transparent shared ledger for creative data",
      "cryptographically linked blocks in chronological order",
      "decentralised validation without intermediaries",
      "smart contracts as executable programs on-chain",
      "non-financial conditions for smart contract execution",
      "conditions from sensors oracles performers or AI systems",
      "infrastructural trust through publicly auditable code",
      "machines that keep the score",
      "ethereum virtual machine (EVM) as global computer",
      "publicly verifiable execution and persistent storage",
      "smart contracts as composable units of logic",
      "blockchain-native authorship in the sonic domain",
      "on-chain sound synthesis",
      "long-form generative music in NFT ecosystems",
      "generative NFTs as time-based executable artworks",
      "minting as distributed composition",
      "procedural music as a blockchain medium",
      "generative algorithms as compositional materials",
      "smart contract minting logic as score",
      "algorithmic canons and historical counterpoint rules",
      "visual score rendering with MIDI export",
      "microtonal tuning selection at mint time",
      "audio-reactive visuals as musical notation analogue",
      "NFT as expert system with variability",
      "posthumanist musical assemblage (Subtraction)",
      "chord-by-chord ownership across a timeline",
      "ongoing collaborative system evolving with each mint",
      "artwork as emergent assemblage of contributions",
      "artists as operators of AI environments",
      "navigating the complexity of musical space",
      "two AI lineages: connectionism and computationalism",
      "automation and creative work in composition",
      "generate select edit continue workflow",
      "continuation models for extending MIDI fragments",
      "generative in-painting between musical fragments",
      "chaining multiple AI models in one workflow",
      "latent space navigation through iterative exploration",
      "biases in training data and artistic control",
      "curatorial composing and aesthetic attractors",
      "creative act of problematisation",
      "music as process and interaction primacy",
      "posthumanist agential assemblages in music",
      "artists as system-builders: encoding process, enforcing trust",
      "blockchain as algorithmic trust enforcement",
      "reliability versus trust in creative infrastructures",
      "smart contracts as vending machines for art logic",
      "decentralised applications (dApps) for composition",
      "DAOs as creative governance structures",
      "decentralised creative networks (DCNs) as compositional infrastructure",
      "performative transactions (PTs) as executable compositional units",
      "features transformations conditions as core primitives",
      "registry contract for discoverability",
      "runner contract for deterministic execution",
      "dependency resolution across nested features",
      "provenance graph as compositional documentation",
      "operational provenance linking causes to outcomes",
      "reading music as a graph of decisions",
      "sample counts (N) and seed variation",
      "families of structurally related outputs",
      "scalar features: pitch time duration velocity",
      "composite features as modular generators",
      "limited transformation sets for predictable streams",
      "symbolic rule-based composition on integer streams",
      "off-chain development environment mirroring on-chain logic",
      "costless experimentation with verifiable execution",
      "server layer abstracting gas estimation and signing",
      "public API as compositional interface",
      "simulate execution and test conditions via API",
      "stable predictable interface for UIs and AI agents",
      "LLMs as reasoning agents for musical tasks",
      "LLMs translating natural language to executable PTs",
      "AI agents as external users of the network",
      "AI agents embedded within transformations",
      "recursive agent transformations that modify the network",
      "meta-compositional events that expand the system",
      "autopoietic agent transformation example",
      "protocol for building compositional ecosystems",
      "distributed and autopoietic compositional logic",
      "agency as continuous shaping of the network",
      "blurred boundary between composer performer and system",
      "case study: Ani(mate) movement VI as PT-composed score",
      "manual construction of a DCN vocabulary",
      "agent-generated vocabularies in Allagma",
      "self-contained composer for MIDI instruments",
      "phase 1: agent designs a PT vocabulary",
      "phase 2: vocabulary generates the composition",
      "LLM as scheduler of generated fragments",
      "interleaved episodes reprises and silences",
      "procedural identity preserved across iterations",
      "distinct individuation of one underlying system",
      "designing conditions for vocabulary emergence",
      "co-construction relation between human and agent",
      "score of prompts for Chain of Thoughts",
      "bar-by-bar generation within the DCN",
      "contextual reasoning over accumulated material history",
      "controlled ambiguity in natural-language instructions",
      "prompt chains as fixed agential operations",
      "notation renderers and playback engines for DCNs",
      "visual environments for inspecting dependencies",
      "tools for crafting compositional conditions",
      "oracles state and sensor-driven musical logic",
      "remixable modular ecosystem of processual contributions",
      "interoperable creative contributions as on-chain modules",
      "provenance-preserving recombination",
      "executable provenance as a new musicological object",
      "compositional infrastructure as living process",
      "epistemic complexity as compositional goal",
      "allagmatic composition as system-level artwork",
      "structural individuation through repeated execution",
      "metastable operational structures",
      "worlding compositional ecosystems",
      "organising free-range creativity",
      "envisioning abstract machines for music",
      "cybernetics and systems aesthetics in composition",
      "second-order cybernetics for creative systems",
      "individuation and allagmatics in artistic research",
      "new kinds of strange agential assemblages",
      "posthuman cultural commons for music systems",
      "interoperability as compositional affordance",
      "provenance-aware musical objects",
      "procedural transparency as aesthetic resource",
      "trustless collaboration through code",
      "transparent collaboration across distributed authors",
      "open-ended compositional protocols",
      "artworks as networks of executable relations",
      "operational boundaries and evaluation criteria",
      "agent self-evaluation during vocabulary growth",
      "matrix of interdependent generators",
      "compositional primitives as reusable PT modules",
      "off-chain server bridging users and blockchain",
      "discoverability correctness persistence authorship",
      "decentralised composition with verifiable history",
      "allagmatic composition",
      "allagmatic composition as compositional ontology",
      "composing for epistemic complexity",
      "epistemically complex artefacts",
      "epistemic topologies in artistic research",
      "experimental system as a machine for making the future",
      "boundary objects with shifting epistemological status",
      "structural individuation in creative systems",
      "metastable machine and margin of indeterminacy",
      "open machine (Simondon)",
      "individuation as ongoing resolution of tensions",
      "transduction as logic of transformation and rupture",
      "allagmatics as general theory of operations",
      "second-order cybernetics and non-trivial machines",
      "autopoiesis and operational closure",
      "observer included in the system",
      "effective complexity in generative systems",
      "balance between regularity and deviation",
      "macrocomposition and microcomposition (Xenakis phases 3–6)",
      "domains of metamodelling (Xenakis phases 3–6)",
      "rhizomatic metamodelling",
      "metamodelisation (Guattari)",
      "metamodel in software engineering",
      "metamodel as schema for other models",
      "metamodelling the space of possible transformations",
      "scaffold of operational potentials",
      "abstract diagram of compositional individuation",
      "diagrammatic thinking and procedural reasoning",
      "autopoietic machine as topological diagram",
      "relations of exteriority (DeLanda)",
      "components detachable and re-pluggable",
      "multiscalar social assemblages",
      "degrees of freedom and universal singularities",
      "local topology of constraints",
      "operational ecology and distributed participation",
      "territorialisation and deterritorialisation in creative systems",
      "crystallisation into recognisable structures",
      "re-aggregation into novel assemblages",
      "transversality and diagonal creation (Boulez)",
      "planes of consistency",
      "lines of flight in compositional networks",
      "generalised chromaticism as continuous variation",
      "superlinear system: rhizome of sound",
      "cartography of variables",
      "musical time as variable parameter",
      "parametrisation as adjustable knobs",
      "behavioural vectors through operational space",
      "space of possible minds",
      "space of possible virtual machines",
      "meta-level creativity and problem-space invention",
      "virtual machines as modular compositional entities",
      "procedural rules rather than aesthetic norms",
      "topological events in compositional systems",
      "internally differentiated and externally responsive systems",
      "inscribing transformations into the network",
      "hypermusic as distributed musical hyperobject",
      "interobjectivity and aesthetic interference patterns",
      "musical work as distributed emergent field",
      "indexical composition and procedural domain",
      "composing on numerical indexes",
      "indexes referring to other indexes",
      "metamodulating operational relations",
      "variation in the conditions of variation",
      "reconfiguring the system’s epistemic space",
      "rules that govern the rules (meta-logic)",
      "metadesigner of systems",
      "metamodels as open-ended partial functional tools",
      "schema as philosophical grounding (Kant)",
      "modularity interoperability introspection",
      "procedural cultural commons",
      "collectively intelligent aesthetic and epistemic forms",
      "cultivating ongoing individuation of relational forms",
    ];

    const TAPE_SEPARATOR = "  |  ";
    const TAPE = PHRASES.join(TAPE_SEPARATOR);

    const POOL_CHARS = (() => {
      const seen = Object.create(null);
      const pool = [];
      const add = (ch) => {
        if (seen[ch]) return;
        seen[ch] = true;
        pool.push(ch);
      };

      for (const phrase of PHRASES) {
        for (const ch of phrase) add(ch);
      }
      add(" ");
      add("|");
      return pool;
    })();

    let semantic = [];
    let rowOffsets = [];
    let lastMaskIndices = [];

    const bursts = [];
    const BURST_MAX_ACTIVE = 6;
    const BURST_SPAWN_GAP_MIN = 0.35;
    const BURST_SPAWN_GAP_MAX = 0.8;
    const BURST_HOLD_MIN = 0.45;
    const BURST_HOLD_MAX = 0.95;
    const BURST_SCRAMBLE_MIN = 0.45;
    const BURST_SCRAMBLE_MAX = 1.0;
    const BURST_RESOLVE_MIN = 0.75;
    const BURST_RESOLVE_MAX = 1.7;
    const SCRAMBLE_RATE = 0.32;
    const RESOLVE_RATE = 0.22;

    let nextBurstAt = 0;
    let mouseNX = 0;
    let mouseNY = 0;
    let lastMouseUpdate = 0;

    const mouseHandler = (event) => {
      const now = event.timeStamp || performance.now();
      if (now - lastMouseUpdate < perf.mouseUpdateMs) return;
      lastMouseUpdate = now;
      mouseNX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouseNY = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };

    window.addEventListener("mousemove", mouseHandler, { passive: true });

    const randCentered = () => Math.random() * 2 - 1;

    const VAR = RANDOMIZE_ON_RELOAD
      ? {
          F1: 3.1 + randCentered() * 0.35,
          F2: 4.0 + randCentered() * 0.45,
          F3: 2.6 + randCentered() * 0.3,
          S1: 1.0 + randCentered() * 0.12,
          S2: 0.78 + randCentered() * 0.1,
          S3: 0.66 + randCentered() * 0.1,
          P1: Math.random() * Math.PI * 2,
          P2: Math.random() * Math.PI * 2,
          P3: Math.random() * Math.PI * 2,
          W1: 1.0 + randCentered() * 0.1,
          W2: 1.0 + randCentered() * 0.1,
          W3: 1.0 + randCentered() * 0.1,
          GRAIN: 0.12 + Math.random() * 0.1,
        }
      : {
          F1: 3.1,
          F2: 4.0,
          F3: 2.6,
          S1: 1.0,
          S2: 0.78,
          S3: 0.66,
          P1: 0,
          P2: 0,
          P3: 0,
          W1: 1.0,
          W2: 1.0,
          W3: 1.0,
          GRAIN: 0.16,
        };

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const randInt = (count) => Math.floor(Math.random() * count);
    const randChoice = (arr) => arr[randInt(arr.length)];
    const randPoolChar = () => POOL_CHARS[randInt(POOL_CHARS.length)];

    const grainNoise = (ix, iy) => {
      const n = Math.sin(ix * 127.1 + iy * 311.7 + VAR.P1) * 43758.5453;
      return (n - Math.floor(n)) * 2 - 1;
    };

    const resize = () => {
      textUpdateMs = perf.textUpdateMs;
      DPR = Math.max(1, Math.min(perf.maxDpr, window.devicePixelRatio || 1));
      W = window.innerWidth;
      H = window.innerHeight;

      canvas.width = Math.floor(W * DPR);
      canvas.height = Math.floor(H * DPR);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      const baseFont = clamp(Math.floor(W / 120), 12, 16);
      fontSize = clamp(Math.round(baseFont * perf.densityScale), 12, 18);
      lineHeight = Math.floor(fontSize * 1.15);
      ctx.font = `${fontSize}px ${FONT_FAMILY}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";

      cellW = ctx.measureText("M").width;
      cellH = lineHeight;
      const currentCols = W / cellW;
      const currentRows = H / cellH;
      const scaleX = currentCols > MAX_COLS ? currentCols / MAX_COLS : 1;
      const scaleY = currentRows > MAX_ROWS ? currentRows / MAX_ROWS : 1;
      const scale = Math.max(scaleX, scaleY);

      if (scale > 1) {
        fontSize = Math.round(fontSize * scale);
        lineHeight = Math.floor(fontSize * 1.15);
        ctx.font = `${fontSize}px ${FONT_FAMILY}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        cellW = ctx.measureText("M").width;
        cellH = lineHeight;
      }

      cols = Math.min(MAX_COLS, Math.max(60, Math.floor(W / cellW)));
      rows = Math.min(MAX_ROWS, Math.max(24, Math.floor(H / cellH)));

      semantic = new Array(rows);
      for (let y = 0; y < rows; y++) {
        semantic[y] = new Array(cols).fill(" ");
      }

      rowOffsets = new Array(rows);
      for (let y = 0; y < rows; y++) {
        rowOffsets[y] = randInt(TAPE.length);
      }

      lastMaskIndices = [];
    };

    const fillSemanticFromTape = (nowSec) => {
      for (let y = 0; y < rows; y++) {
        const wobble = Math.sin(nowSec * 0.55 + y * 0.22) * 0.18;
        rowOffsets[y] =
          (rowOffsets[y] + TAPE_SCROLL_SPEED + wobble) % TAPE.length;

        const base = Math.floor(rowOffsets[y]);
        for (let x = 0; x < cols; x++) {
          const idx = (base + x) % TAPE.length;
          semantic[y][x] = TAPE[idx];
        }
      }
    };

    const spawnBurst = (nowSec) => {
      if (bursts.length >= BURST_MAX_ACTIVE) return;
      if (lastMaskIndices.length === 0) return;

      const lin = lastMaskIndices[randInt(lastMaskIndices.length)];
      const x0 = lin % cols;
      const y0 = Math.floor(lin / cols);

      const from = randChoice(PHRASES);
      let to = randChoice(PHRASES);
      while (to === from && PHRASES.length > 1) to = randChoice(PHRASES);

      const L = Math.min(Math.max(from.length, to.length), cols);
      const fromArr = Array.from(from.padEnd(L, " "));
      const toArr = Array.from(to.padEnd(L, " "));
      const curArr = fromArr.slice();
      const locked = new Array(L).fill(false);

      const hold =
        BURST_HOLD_MIN + Math.random() * (BURST_HOLD_MAX - BURST_HOLD_MIN);
      const scramble =
        BURST_SCRAMBLE_MIN +
        Math.random() * (BURST_SCRAMBLE_MAX - BURST_SCRAMBLE_MIN);
      const resolve =
        BURST_RESOLVE_MIN +
        Math.random() * (BURST_RESOLVE_MAX - BURST_RESOLVE_MIN);

      bursts.push({
        x0,
        y0,
        L,
        fromArr,
        toArr,
        curArr,
        locked,
        age: 0,
        hold,
        scramble,
        resolve,
      });

      const gap =
        BURST_SPAWN_GAP_MIN +
        Math.random() * (BURST_SPAWN_GAP_MAX - BURST_SPAWN_GAP_MIN);
      nextBurstAt = nowSec + gap;
    };

    const updateBursts = (dtSec, nowSec) => {
      if (nowSec >= nextBurstAt) spawnBurst(nowSec);

      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i];
        burst.age += dtSec;

        const tHoldEnd = burst.hold;
        const tScrambleEnd = burst.hold + burst.scramble;
        const tResolveEnd = burst.hold + burst.scramble + burst.resolve;

        if (burst.age <= tHoldEnd) {
          continue;
        }

        if (burst.age <= tScrambleEnd) {
          const mutCount = Math.max(1, Math.floor(burst.L * SCRAMBLE_RATE));
          for (let k = 0; k < mutCount; k++) {
            const p = randInt(burst.L);
            const r = Math.random();
            if (r < 0.45) burst.curArr[p] = burst.fromArr[p];
            else if (r < 0.8) burst.curArr[p] = burst.toArr[p];
            else burst.curArr[p] = randPoolChar();
          }
          continue;
        }

        if (burst.age <= tResolveEnd) {
          const unlocked = [];
          for (let p = 0; p < burst.L; p++) {
            if (!burst.locked[p]) unlocked.push(p);
          }

          const lockCount = Math.max(
            1,
            Math.floor(unlocked.length * RESOLVE_RATE),
          );
          for (let k = 0; k < lockCount; k++) {
            if (unlocked.length === 0) break;
            const idx = randInt(unlocked.length);
            const p = unlocked[idx];
            unlocked.splice(idx, 1);
            burst.locked[p] = true;
            burst.curArr[p] = burst.toArr[p];
          }

          const wiggle = Math.max(1, Math.floor(burst.L * 0.06));
          for (let k = 0; k < wiggle; k++) {
            const p = randInt(burst.L);
            if (burst.locked[p]) continue;
            burst.curArr[p] =
              Math.random() < 0.7 ? burst.toArr[p] : randPoolChar();
          }
          continue;
        }

        bursts.splice(i, 1);
      }
    };

    const applyBurstsToSemantic = () => {
      for (const burst of bursts) {
        const y = clamp(burst.y0, 0, rows - 1);
        for (let i = 0; i < burst.L; i++) {
          const x = (burst.x0 + i) % cols;
          semantic[y][x] = burst.curArr[i];
        }
      }
    };

    const isInsideCenterRect = (px, py) => {
      const cx = W * 0.5;
      const cy = H * 0.5;
      const left = cx - HOLE_RECT_WIDTH_PX * 0.5;
      const right = cx + HOLE_RECT_WIDTH_PX * 0.5;
      const top = cy - HOLE_RECT_HEIGHT_PX * 0.5;
      const bottom = cy + HOLE_RECT_HEIGHT_PX * 0.5;
      return px >= left && px <= right && py >= top && py <= bottom;
    };

    let lastRenderMs = 0;
    let textAccMs = 0;
    let frameId = 0;
    let isPaused = false;
    let userPaused = false;
    let visibilityPaused = false;

    const setPausedState = (nextPaused) => {
      if (nextPaused === isPaused) return;
      isPaused = nextPaused;
      if (isPaused && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
      if (!isPaused && !frameId) {
        lastRenderMs = 0;
        frameId = requestAnimationFrame(frame);
      }
    };

    const readThemeColors = () => {
      if (typeof window === "undefined") return;
      const styles = getComputedStyle(document.documentElement);
      const nextBase = styles.getPropertyValue("--wave-base").trim();
      const nextSem = styles.getPropertyValue("--wave-sem").trim();
      const nextBg = styles.getPropertyValue("--wave-bg").trim();
      if (nextBase) baseColor = nextBase;
      if (nextSem) semColor = nextSem;
      if (nextBg) bgColor = nextBg;
    };

    const paintFrame = (nowMs) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
      lastMaskIndices = [];

      const nowSec = (nowMs || performance.now()) / 1000;
      const t = nowSec * WAVE_SPEED;
      const wSum = VAR.W1 + VAR.W2 + VAR.W3;
      const colDenom = Math.max(1, cols - 1);
      const rowDenom = Math.max(1, rows - 1);
      const invCol = 2 / colDenom;
      const invRow = 2 / rowDenom;
      const mx = mouseNX * MOUSE_WARP;
      const my = mouseNY * MOUSE_WARP;
      let lastColor = "";

      for (let gy = 0; gy < rows; gy++) {
        const y = gy * cellH;
        for (let gx = 0; gx < cols; gx++) {
          const x = gx * cellW;
          const px = x + cellW * 0.5;
          const py = y + cellH * 0.5;
          if (isInsideCenterRect(px, py)) continue;

          const nx = gx * invCol - 1;
          const ny = gy * invRow - 1;
          const wx = nx + mx;
          const wy = ny + my;
          const g = grainNoise(gx, gy) * VAR.GRAIN;

          const a =
            VAR.W1 * Math.sin(wx * VAR.F1 + t * VAR.S1 + VAR.P1) +
            VAR.W2 * Math.sin(wy * VAR.F2 - t * VAR.S2 + VAR.P2) +
            VAR.W3 * Math.sin((wx + wy) * VAR.F3 + t * VAR.S3 + VAR.P3) +
            g;

          const v = clamp(a / (2 * wSum) + 0.5, 0, 1);
          const rampIndex = Math.floor(v * (RAMP.length - 1));
          const baseChar = RAMP[rampIndex];

          let ch = baseChar;
          let color = baseColor;
          if (baseChar === REPLACE_CHAR) {
            ch = semantic[gy][gx];
            color = semColor;
          }

          if (color !== lastColor) {
            ctx.fillStyle = color;
            lastColor = color;
          }
          ctx.fillText(ch, x, y);
        }
      }
    };

    const frame = (nowMs) => {
      if (isPaused) return;
      if (!lastRenderMs) lastRenderMs = nowMs;
      if (perf.targetFrameMs && nowMs - lastRenderMs < perf.targetFrameMs) {
        frameId = requestAnimationFrame(frame);
        return;
      }

      const nowSec = nowMs / 1000;
      const dtSec = clamp((nowMs - lastRenderMs) / 1000, 0.001, 0.05);
      lastRenderMs = nowMs;

      textAccMs += dtSec * 1000;
      if (textAccMs >= textUpdateMs) {
        textAccMs = 0;
        fillSemanticFromTape(nowSec);
        updateBursts(dtSec, nowSec);
        applyBurstsToSemantic();
      } else {
        updateBursts(dtSec, nowSec);
      }

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
      lastMaskIndices = [];

      const t = nowSec * WAVE_SPEED;
      const wSum = VAR.W1 + VAR.W2 + VAR.W3;
      const colDenom = Math.max(1, cols - 1);
      const rowDenom = Math.max(1, rows - 1);
      const invCol = 2 / colDenom;
      const invRow = 2 / rowDenom;
      const mx = mouseNX * MOUSE_WARP;
      const my = mouseNY * MOUSE_WARP;
      let lastColor = "";

      for (let gy = 0; gy < rows; gy++) {
        const y = gy * cellH;
        for (let gx = 0; gx < cols; gx++) {
          const x = gx * cellW;
          const px = x + cellW * 0.5;
          const py = y + cellH * 0.5;
          if (isInsideCenterRect(px, py)) continue;

          const nx = gx * invCol - 1;
          const ny = gy * invRow - 1;
          const wx = nx + mx;
          const wy = ny + my;
          const g = grainNoise(gx, gy) * VAR.GRAIN;

          const a =
            VAR.W1 * Math.sin(wx * VAR.F1 + t * VAR.S1 + VAR.P1) +
            VAR.W2 * Math.sin(wy * VAR.F2 - t * VAR.S2 + VAR.P2) +
            VAR.W3 * Math.sin((wx + wy) * VAR.F3 + t * VAR.S3 + VAR.P3) +
            g;

          const v = clamp(a / (2 * wSum) + 0.5, 0, 1);
          const rampIndex = Math.floor(v * (RAMP.length - 1));
          const baseChar = RAMP[rampIndex];

          let ch = baseChar;
          let color = baseColor;
          if (baseChar === REPLACE_CHAR) {
            ch = semantic[gy][gx];
            color = semColor;
            lastMaskIndices.push(gy * cols + gx);
          }

          if (color !== lastColor) {
            ctx.fillStyle = color;
            lastColor = color;
          }
          ctx.fillText(ch, x, y);
        }
      }

      frameId = requestAnimationFrame(frame);
    };

    const resizeHandler = () => {
      resize();
      readThemeColors();
    };
    const themeHandler = () => {
      readThemeColors();
      if (isPaused) {
        paintFrame();
      }
    };
    const visibilityHandler = () => {
      if (typeof document === "undefined") return;
      visibilityPaused = document.visibilityState === "hidden";
      setPausedState(userPaused || visibilityPaused);
    };

    const externalPauseHandler = (event) => {
      const paused =
        event && event.detail ? Boolean(event.detail.paused) : false;
      userPaused = paused;
      setPausedState(userPaused || visibilityPaused);
    };

    window.addEventListener("resize", resizeHandler);
    document.addEventListener("visibilitychange", visibilityHandler);
    window.addEventListener("bg-toggle", externalPauseHandler);
    window.addEventListener("theme-toggle", themeHandler);

    resize();
    readThemeColors();
    fillSemanticFromTape(0);
    nextBurstAt = 0;
    setPausedState(userPaused);
    if (!isPaused) {
      frameId = requestAnimationFrame(frame);
    }

    return {
      destroy() {
        cancelAnimationFrame(frameId);
        window.removeEventListener("resize", resizeHandler);
        window.removeEventListener("mousemove", mouseHandler);
        document.removeEventListener("visibilitychange", visibilityHandler);
        window.removeEventListener("bg-toggle", externalPauseHandler);
        window.removeEventListener("theme-toggle", themeHandler);
      },
    };
  };
</script>

<canvas class="bg-wave" use:backgroundWave aria-hidden="true"></canvas>

<style>
  .bg-wave {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    display: block;
    z-index: 0;
    pointer-events: none;
  }
</style>
