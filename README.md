# Folio — a research paper summarizer
# ResearchBridge
### MCP-Based Research Intelligence for AI Coding Agents and Researchers

ResearchBridge is an intelligent research platform designed to simplify academic research and bridge the gap between research papers and practical software development.

It enables researchers and AI coding agents to discover academic papers, extract meaningful information, retrieve evidence-backed insights, compare research findings, identify research gaps and generate project suggestions.

By combining academic search, PDF processing, vector-based retrieval, evidence verification and Model Context Protocol (MCP), ResearchBridge transforms complex research workflows into an organized and accessible experience.

---

## ✨ Key Features

- **Multi-Source Academic Search:** Search academic publications across four major sources: arXiv, OpenAlex, Semantic Scholar and Crossref.

- **PDF Ingestion and Processing:** Upload research papers and extract their contents for structured analysis and retrieval.

- **Evidence-Verified Extractions:** Every research claim is supported by a verified source excerpt. Information that cannot be verified is explicitly marked as `not_reported`.

- **Intelligent Paper Summarization:** Explore research papers through structured summaries covering important findings, methodologies, results and future research directions.

- **Research Paper Comparison:** Compare 2–6 research papers using structured comparison matrices and AI-generated insights.

- **Research Gap Identification:** Identify potential research gaps by analyzing individual papers or multiple research publications.

- **AI-Powered Project Suggestions:** Generate practical project ideas based on research findings and identify opportunities for further development.

- **MCP Integration:** Connect ResearchBridge with AI coding agents through 15 MCP tools, 2 resources and 3 prompts.

- **REST API:** Access research functionality through a FastAPI-based REST API.

- **Chrome Extension:** Access research capabilities through a Manifest V3 browser extension.

- **Private Research Library:** Organize uploaded papers and access research materials through a dedicated library.

- **Multiple Themes:** Choose between Vellum (Light) and Reading Room (Dark) themes.

---

## 🏗️ System Architecture

ResearchBridge follows a modular architecture in which the REST API and MCP server act as adapters over a shared service layer.

Both interfaces use the same authentication mechanism and enforce paper ownership rules.

The architecture consists of:

1. **Frontend:** React 19 and TypeScript web application.
2. **Backend:** FastAPI-based REST API.
3. **Database:** PostgreSQL with pgvector for vector-based retrieval.
4. **AI Integration:** Google Gemini for intelligent research analysis.
5. **MCP Server:** Enables AI coding agents to interact with research tools.
6. **Browser Extension:** Chrome extension built using Manifest V3.
7. **Storage and Retrieval:** PDF processing, document extraction and evidence-backed retrieval.

### Architecture Principles

- Shared service layer for REST API and MCP.
- SHA-256 hashed bearer-token authentication.
- Paper ownership verification.
- Evidence-backed research responses.
- Secure handling of API credentials.
- Consistent API response structure.
- Full-text storage only for open-access papers or explicitly uploaded documents.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| UI Components | Radix UI |
| Styling | CSS, Custom Design System |
| Animations | Motion |
| Data Fetching | TanStack Query |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Vector Search | pgvector |
| AI Integration | Google Gemini |
| AI Communication | Model Context Protocol (MCP) |
| Browser Extension | Chrome Manifest V3 |
| PDF Processing | PDF ingestion and text extraction |
| Authentication | SHA-256 Hashed Bearer Tokens |
| Containerization | Docker Compose |
| Testing | Pytest, Ruff, npm test, E2E Testing |

---

## 🚀 Application Modules

### 1. Landing Page (`/`)
- ResearchBridge introduction.
- Evidence-trail demonstration.
- Research workflow overview.
- MCP integration demonstration.
- Research grounding guarantees.

### 2. Academic Search (`/search`)
- Search across four academic sources.
- Filter publications by year.
- Discover relevant research papers.
- Display source availability warnings.

### 3. Research Paper View (`/papers/:id`)
- Three-column research reading interface.
- Structured paper summaries.
- Methodology and results analysis.
- Future research scope.
- Evidence-backed citations.
- Code and equations.
- Paper-grounded question answering.

### 4. Paper Comparison (`/compare`)
- Compare 2–6 research papers.
- Generate structured comparison matrices.
- Identify key differences.
- Combine future research directions.

### 5. Project Studio (`/project`)
- Analyze existing project files.
- Perform explicit file allowlist audits.
- Generate research-based project suggestions.
- Separate published research statements from AI-generated recommendations.

### 6. Research Gaps (`/research-gaps`)
- Analyze research limitations.
- Identify potential research opportunities.
- Generate cross-paper research gap insights.

### 7. Research Library (`/library`)
- Upload and organize research papers.
- View papers using catalogue cards or list layouts.
- Track document processing progress.
- Remove uploaded papers with undo functionality.

### 8. MCP Connection (`/connect`)
- Configure MCP connections.
- Generate client-specific configurations.
- Support Windows, POSIX and Streamable HTTP connections.

### 9. Settings (`/settings`)
- Configure API base URL.
- Manage bearer-token settings.
- Switch between application themes.
- Configure reduced-motion preferences.

---

## 🔌 Model Context Protocol (MCP)

ResearchBridge provides an MCP server that allows AI coding agents and other compatible clients to interact with academic research functionality.

### MCP Capabilities

- 15 MCP tools.
- 2 MCP resources.
- 3 reusable prompts.
- Local stdio communication.
- Streamable HTTP communication.

### Available MCP Resources

- `library://papers`
- `paper://{paper_id}`

### Available MCP Prompts

- `literature_review`
- `implement_from_paper`
- `improve_my_project`

### Supported Integrations

- OpenCode
- Google Antigravity
- Claude Code
- Python MCP SDK

---

## ⚙️ Prerequisites

Before running ResearchBridge locally, make sure you have installed:

- Python 3.11 or later.
- Node.js 20.19 or later.
- Docker Desktop with Docker Compose.
- Git.
- Google Gemini API key (optional when using extractive mode).

---

## 💻 Installation and Setup

### Option 1: Run the Complete Application Using Docker

**1. Clone the repository**

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ResearchBridge
```

**2. Configure environment variables**

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Open the `.env` file and configure:

```env
DEMO_API_TOKEN=your_demo_token
RESEARCHBRIDGE_API_TOKEN=your_api_token
TOKEN_HASH_PEPPER=your_random_secret
GEMINI_API_KEY=your_gemini_api_key
LLM_PROVIDER=gemini
```

For offline mode, use:

```env
LLM_PROVIDER=extractive
```

**3. Start the application**

```bash
docker compose up -d --build
```

**4. Seed demo data**

```bash
docker compose exec api python -m app.scripts.seed_demo
```

**5. Access the application**

| Service | Local URL |
|---|---|
| Web Application | http://localhost:5173 |
| REST API | http://localhost:8000 |
| MCP Server | http://127.0.0.1:8001/mcp |

---

### Option 2: Run Backend and Frontend Separately

**1. Create a Python virtual environment**

```powershell
python -m venv .venv
```

**2. Activate the environment**

```powershell
.venv\Scripts\Activate.ps1
```

**3. Install backend dependencies**

```powershell
python -m pip install -e ".[dev]"
```

**4. Start the database**

```bash
docker compose up -d db
```

**5. Configure environment variables**

```powershell
Copy-Item .env.example .env
```

Configure the required tokens and API credentials in `.env`.

**6. Run database migrations**

```powershell
cd backend
..\.venv\Scripts\alembic upgrade head
```

**7. Seed demo data**

```powershell
..\.venv\Scripts\python -m app.scripts.seed_demo
```

**8. Start the backend server**

```powershell
cd ..
.venv\Scripts\uvicorn app.main:app --app-dir backend --reload
```

**9. Start the frontend**

Open another terminal:

```bash
cd web
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

Navigate to Settings and enter the API token generated by the demo seeding process.

---

## 🧠 AI Configuration

ResearchBridge supports Google Gemini through Google's OpenAI-compatible endpoint.

Add the following configuration to your `.env` file:

```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
LLM_REASONING_EFFORT=low
```

Supported reasoning effort levels:

- minimal
- low
- medium
- high

For offline testing and demonstrations, configure:

```env
LLM_PROVIDER=extractive
```

The extractive provider offers deterministic responses without requiring a Gemini API connection.

---

## 🧩 Chrome Extension Setup

ResearchBridge includes a Chrome extension built using Manifest V3.

**Installation steps:**

1. Navigate to the extension directory.

```bash
cd extension
```

2. Install dependencies.

```bash
npm install
```

3. Run type checking.

```bash
npm run typecheck
```

4. Build the extension.

```bash
npm run build
```

5. Open Chrome and navigate to:

```text
chrome://extensions
```

6. Enable Developer Mode.
7. Select Load unpacked.
8. Choose the `extension/dist` folder.

The extension shares authentication tokens, typography, provenance indicators and warning notes with the web application.

---

## 🧪 Testing and Quality Assurance

ResearchBridge includes automated testing and evaluation tools to improve reliability and maintainability.

### Backend Testing

```bash
python -m pytest backend/tests -q
```

### Backend Code Quality

```bash
python -m ruff check backend/app backend/tests backend/alembic mcp_server demo eval
```

### Frontend Testing

```bash
cd web
npm test
npm run typecheck
npm run build
npm run test:e2e
npm audit
```

### Chrome Extension Testing

```bash
cd extension
npm run typecheck
npm run build
npm audit
```

---

## 🔐 Security and Privacy

ResearchBridge follows security-focused design principles:

- Bearer tokens are stored as SHA-256 hashes rather than plaintext.
- Token hashing uses a configurable pepper.
- Paper ownership is enforced across API and MCP interfaces.
- API credentials are not exposed in frontend code.
- Provider errors redact sensitive credentials.
- Request headers and bodies are not logged.
- Full paper text is stored only for open-access publications or explicitly uploaded documents.

---

## ⚠️ Known Limitations

- **Docker Verification:** The complete Docker Compose stack and live PostgreSQL/pgvector queries have not been fully verified in the documented verification environment.

- **Research Evaluation:** Gold-standard annotations and human evaluation experiments are still pending.

- **Chrome Extension:** Manual browser extension testing has not been completed in the automated testing environment.

- **AI Provider:** Gemini API usage may encounter rate limits or temporary provider errors.

- **Research Extraction:** Section detection uses heuristic-based extraction, which may affect the identification of certain document sections.

- **Extractive Mode:** The extractive provider is primarily intended for offline testing and demonstrations. Gemini or another configured LLM provider is intended for production-quality AI analysis.

- **Ingestion Processing:** Background ingestion uses an in-process asynchronous task pool rather than an external message broker.

---

## 📚 Documentation

Additional project documentation is available in the `docs/` directory.

| Document | Description |
|---|---|
| `design-system.md` | Design guidelines, typography, themes and UI components |
| `demo-script.md` | Application demonstration workflow |
| `clients.md` | MCP client configurations and compatibility |
| `mcp-setup.md` | MCP installation and configuration |
| `extension-testing.md` | Chrome extension testing checklist |
| `security-review.md` | Security, privacy and licensing review |
| `evaluation-report.md` | Evaluation results and research assessment |
| `spec-status.md` | Implemented features and project status |
| `ResearchBridge Documentation Pack.md` | Complete project requirements and technical specifications |

---

## 👥 Team

**Team Pineapple — REVA University**

| Team Member | Responsibility |
|---|---|
| Mohammad Fiziyan Dhada | Team Leader, Foundation and Design System |
| Neeraj Kiran Janakula | Supabase, Authentication, Data and Library |
| Mithun T | Gemini Summarizer Engine |
| Nithish Kumar | Upload Flow and Reading View |
| Prathviraj Godbole | Landing Page, Opening Animation, Deployment and Documentation |

---

## 🙏 Acknowledgements

We acknowledge the open-source technologies and research platforms that contributed to the development of ResearchBridge.

Special thanks to the academic research platforms:

- arXiv
- OpenAlex
- Semantic Scholar
- Crossref

We also acknowledge the developers and communities behind React, FastAPI, PostgreSQL, pgvector, Google Gemini and Model Context Protocol.

---

## 📄 License

The project's licensing information should be added after finalizing the repository's license and the licenses of its dependencies.

---

**ResearchBridge — Turning Academic Research into Actionable Intelligence.**
