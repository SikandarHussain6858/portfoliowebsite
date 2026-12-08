// Single source of truth for flagship and archive projects
export const SITE_ZONES = [
  { id: 'center', label: 'Home', focusPos: { x: 1620, y: 1080 } },
  { id: 'work', label: 'Work', focusPos: { x: 670, y: 420 } },
  { id: 'about', label: 'About', focusPos: { x: 2495, y: 1140 } },
  { id: 'stack', label: 'Stack', focusPos: { x: 1620, y: 1720 } },
  { id: 'contact', label: 'Contact', focusPos: { x: 2510, y: 1755 } }
];

export const MAT_CLUSTERS = [
  {
    id: 'ai-ml',
    label: 'AI & ML',
    subtitle: 'calibrated vision · transformers · onnx',
    labelPos: { x: 670, y: 195 },
    focusPos: { x: 670, y: 390 }
  },
  {
    id: 'agentic-rag',
    label: 'Agentic & RAG',
    subtitle: 'orchestration · offline llm · retrieval',
    labelPos: { x: 2450, y: 195 },
    focusPos: { x: 2450, y: 390 }
  },
  {
    id: 'fullstack',
    label: 'Full-Stack',
    subtitle: 'typescript · next.js · express · firebase',
    labelPos: { x: 670, y: 920 },
    focusPos: { x: 670, y: 1110 }
  },
  {
    id: 'archive',
    label: 'Academic Archive',
    subtitle: 'systems / oop',
    labelPos: { x: 670, y: 1560 },
    focusPos: { x: 670, y: 1750 }
  }
];

export const FLAGSHIP_PROJECTS = [
  {
    id: 'trustskin-ai',
    index: '01',
    title: 'TrustSkin AI — Reliable Skin Lesion Recognition',
    tagline: 'Uncertainty-aware 7-class dermoscopy classifier with calibrated confidence and selective clinical referral.',
    category: 'ai-ml',
    categoryLabel: 'AI & Deep Learning',
    shortCat: 'AI & Deep Learning | Clinical ML',
    cover: 'assets/projects/trustskin-ai.png',
    coverBg: '#122620',
    rot: -1.8,
    matPos: { x: 470, y: 420 },
    role: 'Solo Developer & ML Researcher',
    year: '2026',
    featured: true,
    status: 'Live on Streamlit',
    statusTone: 'live',
    headlineMetric: '75.70% Balanced Acc',
    headlineSub: '+44.9 pts over scratch baseline · 93.6% malignant safe handling',
    repoUrl: 'https://github.com/SikandarHussain6858/TrustSkinAI',
    demoUrl: 'https://trustskinai.streamlit.app/',
    metrics: [
      '75.70% Balanced Acc (+44.9%)',
      '0.0204 ECE Calibration',
      '93.6% Malignant Safe Handling'
    ],
    stack: ['PyTorch', 'ResNet-18', 'MC Dropout', 'Deep Ensembles', 'FastAPI', 'Streamlit'],
    caseStudy: {
      problem: 'Standard skin-lesion classifiers optimize raw accuracy on imbalanced datasets (58.3:1 on MedIMeta Dermatoscopy) and fail silently on rare, high-risk malignant lesions.',
      architecture: 'Built a single-factor ablation ladder (B0 scratch CNN -> R1 pretrained ResNet-18 -> R2 dermoscopy augmentation -> R3s sqrt class weights -> 3-Seed Deep Ensemble) paired with Monte Carlo Dropout (T=25), post-hoc Temperature Scaling fit strictly on val, and selective referral.',
      highlights: [
        'Evaluated on 1,512 strictly held-out test images from 11,720 MedIMeta dermoscopy scans.',
        'Reduced malignant errors (MEL + BCC) by 75% (200 -> 50) and referred 66% of remaining errors at 70% coverage.',
        'Validated gains on hard_6_non_nv (73.30% acc) using 1,000-resample 95% bootstrap CIs and paired McNemar tests (p = 7.4e-71).'
      ],
      impact: 'Demonstrates production-minded ML reliability: knowing when a model is uncertain and safely escalating borderline cases.'
    }
  },
  {
    id: 'bug-triage',
    index: '02',
    title: 'Automated Bug Report Triage System',
    tagline: 'Multi-task CodeBERT + ONNX Runtime pipeline classifying 163,695 Chromium bug reports with explainability.',
    category: 'ai-ml',
    categoryLabel: 'ML Systems & Full-Stack',
    shortCat: 'CodeBERT | ONNX | Full-Stack',
    cover: 'assets/projects/bug-triage.png',
    coverBg: '#1c1f26',
    rot: 1.5,
    matPos: { x: 870, y: 450 },
    role: 'End-to-End ML & Full-Stack',
    year: '2026',
    featured: true,
    status: 'Live Demo',
    statusTone: 'live',
    headlineMetric: '163,695 Bug Reports',
    headlineSub: 'CodeBERT Multi-Task + ONNX Runtime + React UI',
    repoUrl: 'https://github.com/SikandarHussain6858/Automated-Bug-Triage-System',
    demoUrl: 'https://bug-triage-frontend.vercel.app',
    metrics: [
      '163,695 Chromium Bugs',
      'CodeBERT + ONNX',
      'Multi-Task Learning'
    ],
    stack: ['CodeBERT', 'PyTorch', 'ONNX Runtime', 'FastAPI', 'React', 'Tailwind CSS'],
    caseStudy: {
      problem: 'Engineering teams waste hours manually routing messy bug reports containing stack traces, code snippets, and missing metadata.',
      architecture: 'Two-phase system progressing from TF-IDF + classical ML baselines (Random Forest, SVM, Logistic Regression) to a fine-tuned microsoft/codebert-base multi-task model exported to ONNX and served via FastAPI to a React + Tailwind dashboard.',
      highlights: [
        'Predicts Component, Priority, and Resolution Time simultaneously from noisy unstructured text.',
        'Exported PyTorch weights to ONNX Runtime for fast, lightweight API inference.',
        'Built an interactive React frontend with visual token-attention explainability.'
      ],
      impact: 'Live end-to-end ML product combining classical baselines, transformer fine-tuning, ONNX optimization, and explainable UI.'
    }
  },
  {
    id: 'multi-agent-saas',
    index: '03',
    title: 'Multi-Agent SaaS Dashboard',
    tagline: 'Full-stack multi-agent orchestrator coordinating Research, Writer, and Reviewer agents with persistent runs.',
    category: 'agentic-rag',
    categoryLabel: 'Agentic AI & Full-Stack',
    shortCat: 'Agentic AI | FastAPI | React',
    cover: 'assets/projects/multi-agent-saas.png',
    coverBg: '#e8dfd1',
    rot: -1.2,
    matPos: { x: 2070, y: 420 },
    role: 'Agentic Systems & Backend',
    year: '2026',
    featured: true,
    status: 'Full-Stack AI',
    statusTone: 'terra',
    headlineMetric: '3 Specialized Agents',
    headlineSub: 'Research -> Writer -> Reviewer orchestration',
    repoUrl: 'https://github.com/SikandarHussain6858/Multi-Agent-SaaS-Dashboard',
    demoUrl: '',
    metrics: [
      '3 Specialized Agents',
      'FastAPI + Alembic',
      'Dockerized Backend'
    ],
    stack: ['Python', 'FastAPI', 'Multi-Agent Orchestration', 'React', 'SQLite', 'Docker'],
    caseStudy: {
      problem: 'Single-prompt LLM calls struggle on multi-step content and research workflows that require planning, drafting, and quality review.',
      architecture: 'Modular Python backend with a core orchestrator coordinating Research, Writer, and Reviewer agents, backed by SQLite + Alembic migrations, containerized via Dockerfile, and paired with a React dashboard.',
      highlights: [
        'Separated agent responsibilities into dedicated modules (research_agent.py, writer_agent.py, reviewer_agent.py).',
        'Persisted agent execution state and run history in SQLite with Alembic schema migrations.',
        'Exposed clean REST endpoints in FastAPI for triggering and inspecting multi-agent runs.'
      ],
      impact: 'Demonstrates clean backend architecture for stateful agentic workflows beyond notebook prototypes.'
    }
  },
  {
    id: 'northbound',
    index: '04',
    title: 'Northbound by HBR — Expedition Booking & Ops Platform',
    tagline: 'Full-stack group tour booking platform and step-wise operations portal replacing manual Forms & WhatsApp.',
    category: 'fullstack',
    categoryLabel: 'Full-Stack Engineering',
    shortCat: 'TypeScript | React 18 | Express 5',
    cover: 'assets/projects/northbound.png',
    coverBg: '#1c242b',
    rot: 1.3,
    matPos: { x: 470, y: 1150 },
    role: 'Full-Stack Software Engineer',
    year: '2026',
    featured: true,
    status: 'In Development',
    statusTone: 'amber',
    headlineMetric: 'Public App + Ops Portal',
    headlineSub: 'OpenAPI spec · 5-suite automated API tests',
    repoUrl: 'https://github.com/SikandarHussain6858/northbound',
    demoUrl: '',
    metrics: [
      'Public App + Ops Portal',
      'OpenAPI Spec',
      '5-Suite API Tests'
    ],
    stack: ['TypeScript', 'React 18', 'Three.js', 'Express 5', 'Tailwind CSS'],
    caseStudy: {
      problem: 'Tour operators in northern Pakistan rely on fragmented Google Forms, Sheets, and WhatsApp IBFT screenshots, causing overbooking and missed payment confirmations.',
      architecture: 'TypeScript monorepo with a React 18 + Three.js + Tailwind public booking frontend and an Express 5 backend API, documented with OpenAPI, PRD, Architecture, Database, and Security specs.',
      highlights: [
        'Designed both customer-facing expedition discovery/booking and internal step-wise operations workflows.',
        'Maintains 5 versioned automated API test suites (test:api:v1 through test:api:v5).',
        'Full engineering documentation suite covering PRD, database schema, UX flows, and security.'
      ],
      impact: 'Shows production software engineering discipline: specs, typed contracts, tests, and real business workflow design.'
    }
  },
  {
    id: 'nust-local-chatbot',
    index: '05',
    title: 'NUST Local Chatbot — Offline Admissions RAG',
    tagline: '100% offline CPU-only Retrieval-Augmented Generation assistant running Llama 3.2 and ChromaDB.',
    category: 'agentic-rag',
    categoryLabel: 'Agentic & RAG',
    shortCat: 'Offline RAG | Llama 3.2 | ChromaDB',
    cover: 'assets/projects/nust-local-chatbot.png',
    coverBg: '#1a241e',
    rot: 1.4,
    matPos: { x: 2450, y: 395 },
    role: 'Solo Developer',
    year: '2026',
    featured: false,
    status: 'Offline RAG',
    statusTone: 'sage',
    headlineMetric: '100% Offline',
    headlineSub: 'Runs on CPU-only 8GB RAM · Zero external API calls',
    repoUrl: 'https://github.com/SikandarHussain6858/nustlocalchatbot',
    demoUrl: '',
    metrics: [
      '100% Offline',
      'CPU-Only 8GB RAM',
      'Verified Citations'
    ],
    stack: ['Python', 'Ollama (Llama 3.2)', 'ChromaDB', 'all-MiniLM-L6-v2', 'Streamlit'],
    caseStudy: {
      problem: 'Prospective students need accurate NUST admissions answers without hallucination or cloud API dependency.',
      architecture: 'Scraped 64 verified Q&As from official NUST FAQs, indexed into a local ChromaDB vector store with all-MiniLM-L6-v2 embeddings, and served via Ollama (llama3.2:3b) inside a custom Streamlit UI.',
      highlights: [
        'Operates completely offline on standard 8GB RAM laptops with no GPU required.',
        'Maintains conversational session memory for follow-up questions.',
        'Attaches category and FAQ chunk source citations to every response.'
      ],
      impact: 'Built for Local Chatbot Showdown 2026, proving practical privacy-preserving RAG under tight hardware budgets.'
    }
  },
  {
    id: 'presentation-hub',
    index: '06',
    title: 'Presentation Hub',
    tagline: 'Interactive web platform for creating, managing, and delivering dynamic presentations with Firebase.',
    category: 'fullstack',
    categoryLabel: 'Full-Stack Web',
    shortCat: 'Next.js | Firebase | Vercel',
    cover: 'assets/projects/presentation-hub.png',
    coverBg: '#1e293b',
    rot: -1.5,
    matPos: { x: 870, y: 1125 },
    role: 'Full-Stack Developer',
    year: '2026',
    featured: false,
    status: 'Live Demo',
    statusTone: 'live',
    headlineMetric: 'Next.js + Firebase',
    headlineSub: 'Deployed live on Vercel with auth & middleware',
    repoUrl: 'https://github.com/SikandarHussain6858/Presentation-Hub-Next-js-app',
    demoUrl: 'https://presentation-hub-next-js-app.vercel.app',
    metrics: [
      'Next.js + Firebase',
      'Auth & Middleware',
      'Live on Vercel'
    ],
    stack: ['Next.js', 'React', 'Firebase', 'JavaScript'],
    caseStudy: {
      problem: 'Needed a fast, browser-based workspace for organizing and presenting interactive digital content.',
      architecture: 'Next.js App Router frontend with route middleware and Firebase Authentication + cloud persistence.',
      highlights: [
        'Implemented protected routes via Next.js middleware and Firebase Auth.',
        'Deployed and verified live on Vercel.'
      ],
      impact: 'Clean, live full-stack web app demonstrating React/Next.js and cloud auth integration.'
    }
  },
  {
    id: 'rag-chatbot',
    index: '07',
    title: 'Production RAG Document Assistant',
    tagline: 'Multi-document conversational Q&A assistant with HuggingFace embeddings, Chroma/FAISS, and Groq inference.',
    category: 'agentic-rag',
    categoryLabel: 'Agentic & RAG',
    shortCat: 'LangChain | FAISS | Groq',
    cover: 'assets/projects/rag-chatbot.png',
    coverBg: '#1a1d21',
    rot: -1.0,
    matPos: { x: 2830, y: 445 },
    role: 'Solo Developer',
    year: '2026',
    featured: false,
    status: 'Open Source',
    statusTone: 'terra',
    headlineMetric: 'PDF & TXT RAG',
    headlineSub: 'Local embeddings + Groq fast LLM inference',
    repoUrl: 'https://github.com/SikandarHussain6858/Rag-Chatbot',
    demoUrl: '',
    metrics: [
      'PDF & TXT Ingestion',
      'Groq Fast Inference',
      'ChromaDB / FAISS'
    ],
    stack: ['Python', 'LangChain', 'Groq API', 'HuggingFace Embeddings', 'Streamlit'],
    caseStudy: {
      problem: 'Extracting accurate answers from large PDF and text documents requires semantic retrieval and low-latency generation.',
      architecture: 'Document ingestion and chunking pipeline paired with free local HuggingFace embeddings, persistent ChromaDB/FAISS storage, and Groq LLM inference.',
      highlights: [
        'Modularized into document_processor.py, vector_store.py, chatbot.py, and api.py.',
        'Supports conversational memory and configurable retrieval parameters.'
      ],
      impact: 'Reusable RAG foundation with clean separation between ingestion, indexing, API, and UI.'
    }
  }
];

export const ARCHIVE_PROJECTS = [
  {
    id: 'remote-patient',
    index: '08',
    title: 'Remote Patient Monitoring System',
    tagline: 'Academic team project led as Project Lead for patient vitals tracking, relational database design, and desktop UI.',
    category: 'archive',
    categoryLabel: 'Java · JavaFX · MySQL',
    shortCat: 'Java | JavaFX | MySQL',
    cover: 'assets/projects/remote-patient.png',
    coverBg: '#0f172a',
    rot: -1.1,
    matPos: { x: 470, y: 1790 },
    role: 'Project Lead & Java Developer',
    year: '2025',
    status: 'Academic Archive',
    statusTone: 'sage',
    headlineMetric: 'JavaFX + MySQL',
    headlineSub: 'Relational vitals tracking & role-based desktop UI',
    description: 'Academic team project led as Project Lead for patient vitals tracking, relational database design, and desktop UI.',
    repoUrl: 'https://github.com/SikandarHussain6858/OOP-Project-Remote-Patient-Monitering-System',
    demoUrl: '',
    metrics: [
      'JavaFX Desktop UI',
      'MySQL Relational Schema',
      'OOP Architecture'
    ],
    stack: ['Java', 'JavaFX', 'MySQL', 'JDBC', 'OOP'],
    caseStudy: {
      problem: 'Patients and clinicians needed a structured desktop interface for logging, reviewing, and flagging abnormal vital signs.',
      architecture: 'Object-oriented JavaFX desktop application backed by a normalized MySQL relational database with JDBC persistence.',
      highlights: [
        'Led team architecture and task delegation across UI, database schema, and business logic.',
        'Implemented patient vitals tracking, history views, and clean separation of concerns.'
      ],
      impact: 'Built strong foundations in object-oriented design, relational modeling, and team leadership.'
    }
  },
  {
    id: 'mine-escape',
    index: '09',
    title: 'Mine Escape Game',
    tagline: '2D maze puzzle game in C++ focused on pathfinding algorithms, dynamic memory management, and object-oriented design.',
    category: 'archive',
    categoryLabel: 'C++ · OOP · Algorithms',
    shortCat: 'C++ | OOP | Algorithms',
    cover: 'assets/projects/mine-escape.png',
    coverBg: '#1b1d1c',
    rot: 1.4,
    matPos: { x: 870, y: 1765 },
    role: 'Solo Developer',
    year: '2024',
    status: 'Academic Archive',
    statusTone: 'amber',
    headlineMetric: 'C++ Pathfinding',
    headlineSub: '2D grid traversal & memory-safe OOP game loop',
    description: '2D maze puzzle game in C++ focused on pathfinding algorithms, dynamic memory management, and object-oriented design.',
    repoUrl: 'https://github.com/SikandarHussain6858/Mine-Escape-Game',
    demoUrl: '',
    metrics: [
      'C++17 OOP',
      'Pathfinding Logic',
      'Dynamic Memory'
    ],
    stack: ['C++', 'OOP', 'Algorithms', 'Data Structures'],
    caseStudy: {
      problem: 'Designing a responsive 2D puzzle game in C++ with deterministic hazard avoidance and clean entity state management.',
      architecture: 'Modular C++ class hierarchy managing grid state, player/hazard entities, and pathfinding traversal.',
      highlights: [
        'Applied dynamic memory management and encapsulation across game entities.',
        'Implemented algorithmic maze navigation and win/loss state transitions.'
      ],
      impact: 'Solidified core algorithmic problem-solving and low-level C++ engineering fundamentals.'
    }
  }
];
