<![CDATA[<div align="center">

<img src="https://img.shields.io/badge/AI%20Agent%20Studio-v1.0.0-7C6DFA?style=for-the-badge&logo=openai&logoColor=white" alt="Version" />

# ✨ AI Agent Studio

**Build, configure, and chat with custom AI agents — powered by GPT-4o**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![Express](https://img.shields.io/badge/Express-4.18-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.x-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?style=flat-square&logo=openai&logoColor=white)](https://openai.com)
[![MUI](https://img.shields.io/badge/Material%20UI-5.x-007FFF?style=flat-square&logo=mui&logoColor=white)](https://mui.com)
[![Vite](https://img.shields.io/badge/Vite-4.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)

</div>

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Problem Statement](#-problem-statement)
- [Solution](#-solution)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Folder Structure](#-folder-structure)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Demo Flow](#-demo-flow)
- [Screenshots](#-screenshots)
- [Future Scope](#-future-scope)

---

## 🚀 Project Overview

**AI Agent Studio** is a full-stack SaaS application that lets users create, manage, and chat with custom AI agents backed by OpenAI's GPT models. Each agent is defined by a **system prompt**, **model selection**, and **behavioural parameters** — no code required.

Think of it as a personal workspace for AI assistants:

| Feature | Description |
|---|---|
| 🤖 **Agent Builder** | Define an agent's name, persona, and system prompt |
| 💬 **Live Chat** | Multi-turn conversations with full history retained in MongoDB |
| 📋 **Templates** | 5 pre-built templates (PRD Generator, Code Reviewer, SQL Expert, DevOps, Learning) |
| 📊 **History Browser** | Searchable, paginated table of all past conversations |
| 🎨 **Modern UI** | GitHub Copilot-inspired dark interface built with Material UI |

---

## ❗ Problem Statement

Interacting with AI models today typically requires:

1. **Repetitive prompt engineering** — users must type the same context or instructions at the start of every conversation.
2. **No persistence** — chat history disappears on page refresh; there is no centralised store.
3. **Single-model lock-in** — switching between GPT-4o, GPT-4o-mini, or GPT-3.5 requires digging through settings.
4. **No reusability** — a well-crafted "Code Reviewer" prompt cannot be saved and shared.

This forces developers, product managers, and learners to reinvent the wheel every session.

---

## ✅ Solution

AI Agent Studio solves these problems by introducing the concept of a **persistent, configurable AI agent**:

```
User writes a system prompt once → saves it as a named Agent
        ↓
Chats with the Agent → full conversation history auto-saved to MongoDB
        ↓
Returns later → history loads automatically, context is preserved
        ↓
Shares the Agent config → teammates get identical behaviour
```

Key design decisions:
- **System prompt is agent-owned** — injected at the top of every OpenAI request automatically.
- **Flat conversation schema** — each `Conversation` document stores one complete Q&A turn `{ userPrompt, aiResponse }`, enabling simple pagination and search.
- **Retry-aware HTTP client** — the frontend automatically retries `GET` requests on transient 5xx/network errors with exponential back-off.
- **Template library** — 5 battle-tested system prompts let users create production-quality agents in seconds.

---

## 🏗️ Architecture

### High-Level Diagram

```
┌───────────────────────────────────────────────────────────────┐
│                        Browser                                │
│   React SPA (Vite)  ─── Axios ──► /api/v1 (dev proxy)        │
└───────────────────────────────┬───────────────────────────────┘
                                │ HTTP / JSON
┌───────────────────────────────▼───────────────────────────────┐
│                    Express Server :5000                        │
│                                                               │
│  Helmet → CORS → Morgan → Body Parser → Router                │
│                                │                              │
│            ┌───────────────────┼──────────────────┐           │
│            ▼                   ▼                  ▼           │
│     agentController     chatController       /health          │
│            │                   │                              │
│            ▼                   ▼                              │
│      agentService         chatService                         │
│            │               │       │                          │
│            ▼               ▼       ▼                          │
│    agentRepository  convRepository  OpenAIService             │
│            │               │              │                   │
└────────────┼───────────────┼──────────────┼───────────────────┘
             │               │              │
         MongoDB          MongoDB       OpenAI API
      (agents coll.)  (conversations)  (GPT-4o etc.)
```

### Clean Architecture Layers

```
backend/src/
├── config/          ← Environment & DB connection (outermost config)
├── domain/          ← Business rules: models, validators, repositories
├── application/     ← Use cases: agentService, chatService
├── infrastructure/  ← External adapters: OpenAIService
└── interfaces/      ← HTTP delivery: controllers, routes, middleware
```

Dependency direction: `interfaces → application → domain ← infrastructure`

No layer imports from a layer further out. The domain has zero framework dependencies.

---

## 🛠 Technology Stack

### Backend

| Package | Version | Purpose |
|---|---|---|
| **Node.js** | 18+ | JavaScript runtime |
| **Express** | 4.18 | HTTP framework |
| **Mongoose** | 7.x | MongoDB ODM |
| **OpenAI SDK** | 4.x | GPT model calls |
| **Helmet** | 7.x | Security headers (OWASP) |
| **CORS** | 2.x | Cross-origin request control |
| **express-validator** | 7.x | Input validation |
| **Morgan** | 1.x | HTTP access logging |
| **dotenv** | 16.x | Environment variable loading |
| **nodemon** | 3.x | Dev auto-reload |

### Frontend

| Package | Version | Purpose |
|---|---|---|
| **React** | 18 | UI library |
| **Vite** | 4.x | Build tool & dev server |
| **Material UI** | 5.x | Component library |
| **React Router** | 6.x | Client-side routing |
| **Axios** | 1.x | HTTP client with interceptors |

### Infrastructure

| Service | Purpose |
|---|---|
| **MongoDB** | Persistent storage (agents + conversations) |
| **OpenAI API** | AI inference (GPT-4o, GPT-4o-mini, GPT-3.5-Turbo) |

---

## 📁 Folder Structure

```
ai-agent-studio/
│
├── README.md
│
├── backend/                          Node + Express API
│   ├── server.js                     Boot entry point
│   ├── package.json
│   ├── .env.example                  Environment variable template
│   └── src/
│       ├── config/
│       │   ├── database.js           Mongoose connection
│       │   └── env.js                Validated env vars
│       ├── domain/
│       │   ├── errors/
│       │   │   └── AppError.js       Typed HTTP errors
│       │   ├── models/
│       │   │   ├── Agent.js          Mongoose schema
│       │   │   └── Conversation.js   Mongoose schema
│       │   ├── validators/
│       │   │   ├── agentValidator.js
│       │   │   ├── chatValidator.js
│       │   │   └── messageValidator.js
│       │   └── repositories/
│       │       ├── agentRepository.js
│       │       └── conversationRepository.js
│       ├── application/
│       │   ├── agentService.js       Agent CRUD use cases
│       │   └── chatService.js        Chat + history use cases
│       ├── infrastructure/
│       │   └── openai/
│       │       ├── openaiClient.js   Raw SDK adapter
│       │       └── openAIService.js  High-level AI service
│       └── interfaces/
│           ├── middleware/
│           │   ├── errorHandler.js
│           │   └── validate.js
│           ├── controllers/
│           │   ├── agentController.js
│           │   └── chatController.js
│           └── routes/
│               ├── index.js
│               ├── agentRoutes.js
│               └── chatRoutes.js
│
└── frontend/                         React + Vite SPA
    ├── index.html
    ├── vite.config.js                Dev proxy + path aliases
    ├── jsconfig.json
    ├── package.json
    └── src/
        ├── main.jsx                  App bootstrap
        ├── App.jsx                   Route tree
        ├── config/
        │   ├── api.js                Axios instance + retry interceptor
        │   └── agentTemplates.js     5 predefined agent templates
        ├── theme/
        │   └── index.js              MUI dark theme (Copilot-style)
        ├── services/
        │   ├── apiService.js         Unified service with loading state
        │   ├── agentService.js       Agent HTTP helpers
        │   └── chatService.js        Chat HTTP helpers
        ├── hooks/
        │   ├── useAgents.js
        │   ├── useConversation.js
        │   ├── useApiLoading.js
        │   └── useApiCall.js
        ├── context/
        │   └── ChatContext.jsx
        ├── components/
        │   ├── common/
        │   │   ├── LoadingSpinner.jsx
        │   │   ├── EmptyState.jsx
        │   │   └── ConfirmDialog.jsx
        │   ├── layout/
        │   │   ├── MainLayout.jsx
        │   │   ├── Header.jsx
        │   │   └── Sidebar.jsx
        │   ├── agents/
        │   │   ├── AgentCard.jsx
        │   │   ├── AgentForm.jsx
        │   │   └── TemplateSelector.jsx
        │   └── chat/
        │       ├── ChatWindow.jsx
        │       ├── MessageBubble.jsx
        │       └── ConversationList.jsx
        └── pages/
            ├── Dashboard.jsx
            ├── AgentsPage.jsx
            ├── CreateAgentPage.jsx
            ├── EditAgentPage.jsx
            ├── ChatPage.jsx
            ├── HistoryPage.jsx
            └── NotFound.jsx
```

---

## 💻 Installation

### Prerequisites

| Requirement | Version |
|---|---|
| Node.js | ≥ 18.0.0 |
| npm | ≥ 9.0.0 |
| MongoDB | ≥ 6.0 (local) or MongoDB Atlas |
| OpenAI API Key | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |

---

### 1 — Clone the repository

```bash
git clone https://github.com/your-username/ai-agent-studio.git
cd ai-agent-studio
```

### 2 — Install backend dependencies

```bash
cd backend
npm install
```

### 3 — Configure environment variables

```bash
cp .env.example .env
```

Open `backend/.env` and fill in your values (see [Environment Variables](#-environment-variables) below).

### 4 — Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 5 — Start MongoDB

**Local:**
```bash
mongod --dbpath /data/db
```

**Docker:**
```bash
docker run -d -p 27017:27017 --name mongo mongo:7
```

**MongoDB Atlas:** copy the connection string into `MONGODB_URI` in `.env`.

### 6 — Start the backend

```bash
cd backend
npm run dev          # nodemon — auto-reloads on file changes
# or
npm start            # node — production mode
```

Backend starts at **http://localhost:5000**

### 7 — Start the frontend

```bash
cd frontend
npm run dev
```

Frontend starts at **http://localhost:5173**

The Vite dev server proxies all `/api` requests to the Express backend — no CORS issues during development.

### 8 — Open the app

Navigate to **http://localhost:5173** in your browser. 🎉

---

## 🔐 Environment Variables

Create `backend/.env` based on `.env.example`:

```env
# ── Application ────────────────────────────────────────────────
NODE_ENV=development
PORT=5000

# ── Database ───────────────────────────────────────────────────
# Local:  mongodb://localhost:27017/ai-agent-studio
# Atlas:  mongodb+srv://<user>:<password>@cluster.mongodb.net/ai-agent-studio
MONGODB_URI=mongodb://localhost:27017/ai-agent-studio

# ── OpenAI ─────────────────────────────────────────────────────
# Get your key at https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-...

# ── CORS ───────────────────────────────────────────────────────
# Frontend origin — no trailing slash
CORS_ORIGIN=http://localhost:5173
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Runtime environment |
| `PORT` | No | `5000` | Express server port |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string |
| `OPENAI_API_KEY` | **Yes** | — | OpenAI secret key |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed frontend origin |

> **Security:** Never commit `.env` to version control. The `.gitignore` excludes it by default.

---

## 📡 API Documentation

Base URL: `http://localhost:5000/api/v1`

All responses follow the envelope: `{ success: boolean, data: any }` or `{ success: false, error: { message, fields? } }`.

### Health

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Server + process health check |

```bash
curl http://localhost:5000/api/v1/health
# → { "success": true, "data": { "status": "ok" } }
```

---

### Agents

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/agents` | List all agents (newest first) |
| `POST` | `/agents` | Create a new agent |

#### `POST /agents` — Request body

```json
{
  "name": "Code Reviewer",
  "description": "Reviews code for bugs and best practices",
  "systemPrompt": "You are a meticulous senior software engineer...",
  "model": "gpt-4o",
  "temperature": 0.2,
  "maxTokens": 2048
}
```

#### `GET /agents` — Response

```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1...",
      "name": "Code Reviewer",
      "description": "Reviews code for bugs and best practices",
      "systemPrompt": "You are a meticulous...",
      "model": "gpt-4o",
      "temperature": 0.2,
      "maxTokens": 2048,
      "createdAt": "2026-07-14T10:00:00.000Z",
      "updatedAt": "2026-07-14T10:00:00.000Z"
    }
  ]
}
```

---

### Chat

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/chat` | Send a prompt → receive AI response |
| `GET` | `/history/:agentId` | Get conversation history for an agent |

#### `POST /chat` — Request body

```json
{
  "agentId": "64f1...",
  "userPrompt": "Review this function: function add(a,b){ return a+b }"
}
```

#### `POST /chat` — Response `201`

```json
{
  "success": true,
  "data": {
    "_id": "64f2...",
    "agentId": "64f1...",
    "userPrompt": "Review this function: ...",
    "aiResponse": "The function is syntactically correct. Here are my observations...",
    "createdAt": "2026-07-14T10:05:00.000Z"
  }
}
```

#### `GET /history/:agentId` — Response `200`

```json
{
  "success": true,
  "data": [
    {
      "_id": "64f2...",
      "agentId": "64f1...",
      "userPrompt": "Review this function...",
      "aiResponse": "The function is syntactically correct...",
      "createdAt": "2026-07-14T10:05:00.000Z"
    }
  ]
}
```

---

### Error Responses

| Status | Code | Meaning |
|---|---|---|
| `422` | `VALIDATION` | Invalid request body / params |
| `404` | `NOT_FOUND` | Agent or resource not found |
| `429` | `RATE_LIMITED` | OpenAI rate limit exceeded |
| `502` | `SERVER_ERROR` | Upstream (OpenAI) error |

```json
{
  "success": false,
  "error": {
    "message": "Agent not found",
    "fields": [{ "field": "agentId", "message": "agentId must be a valid MongoDB ObjectId" }]
  }
}
```

---

## 🎬 Demo Flow

Follow these steps to explore every feature of the app:

```
Step 1 — Open the app at http://localhost:5173
         ↓
Step 2 — Click "Create Agent" on the Dashboard
         ↓
Step 3 — Select the "Code Reviewer" template
         → All fields are auto-filled with a production-quality system prompt
         ↓
Step 4 — Optionally rename the agent, then click "Create Agent"
         → Success snackbar → redirected to My Agents
         ↓
Step 5 — Click "Open Chat" on the agent card
         → Chat page opens with the agent pre-selected
         ↓
Step 6 — Type a message, e.g. "Review this: const x = 1; var y = x+1"
         → Animated typing dots appear
         → AI response is displayed with timestamp
         ↓
Step 7 — Continue the conversation (history is retained across page refreshes)
         ↓
Step 8 — Navigate to History in the sidebar
         → Select the agent from the dropdown
         → Search "Review" to filter results
         → Click any row to open the full Q&A in a dialog
         → Copy the AI response to clipboard
         ↓
Step 9 — Go back to My Agents, click Edit on the agent
         → Modify the system prompt, save
         ↓
Step 10 — Return to Chat — new messages use the updated system prompt
```

---

## 📸 Screenshots

> Replace the placeholders below with actual screenshots after running the app.

### Dashboard
```
[ Screenshot: Dashboard with stat cards, agent grid, and recent conversations ]
Path: docs/screenshots/dashboard.png
```

### Create Agent — Template Selector
```
[ Screenshot: Template selector with 5 cards (PRD, Code Review, SQL, DevOps, Learning) ]
Path: docs/screenshots/create-agent-templates.png
```

### Chat Interface
```
[ Screenshot: Two-panel chat with agent selector on left and message bubbles on right ]
Path: docs/screenshots/chat.png
```

### Conversation History
```
[ Screenshot: Paginated table with search highlighting and row expand dialog ]
Path: docs/screenshots/history.png
```

### Agent Card
```
[ Screenshot: Agent card grid showing model badge, description, created date, and Chat button ]
Path: docs/screenshots/agent-cards.png
```

---

## �️ Demo Mode

AI Agent Studio ships with a **fully functional in-memory mock repository** so you can run the entire application — including all CRUD operations — without installing MongoDB.

### Current state

| Property | Value |
|---|---|
| Storage backend | In-memory JavaScript arrays (`data/mockDb.js`) |
| CRUD operations | Fully functional (Create, Read, Update, Delete) |
| Data persistence | Retained for the lifetime of the Node.js process |
| Pre-loaded data | 5 demo agents + 10 realistic conversations |
| MongoDB required | ❌ No |

The **Demo Mode banner** appears at the top of the React UI whenever `USE_MOCK_DB=true`. It disappears automatically when you switch to MongoDB — no frontend code change needed.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ 🗄  Running in Demo Mode  (Mock Database) — data resets on server restart   │
│                                             Set USE_MOCK_DB=false for MongoDB│ ✕
└──────────────────────────────────────────────────────────────────────────────┘
```

---

### Enabling MongoDB (when you're ready)

The switch requires **three steps and zero frontend code changes** — the Repository Pattern fully abstracts the persistence layer from all other layers.

**Step 1 — Set the flag in `backend/.env`:**

```env
USE_MOCK_DB=false
```

**Step 2 — Configure your MongoDB connection:**

```env
MONGODB_URI=mongodb://localhost:27017/ai-agent-studio
# or Atlas:
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/ai-agent-studio
```

**Step 3 — Install Mongoose and restart:**

```bash
cd backend
npm install mongoose
npm run dev
```

The server will log:

```
[RepositoryFactory] Using MongoRepository
[Database] MongoDB connected successfully
```

---

### Why no frontend changes are needed

```
Controllers  ──► Services  ──► Repositories  ──► Storage
                                     ↑
                          RepositoryFactory reads
                           USE_MOCK_DB at boot
                          and wires the correct
                          implementation here.
                         Everything above is blind
                          to which store is active.
```

The **Repository Pattern** defines a fixed contract (`IAgentRepository`, `IConversationRepository`) that both `MockRepository` and `MongoRepository` implement. Services and controllers depend only on that contract — they call the same methods (`findAll`, `findById`, `create`, `update`, `remove`) regardless of the underlying storage engine.

| Layer | Knows about storage? |
|---|---|
| React frontend | ❌ Never |
| Controllers (`agentController`, `chatController`) | ❌ Never |
| Services (`agentService`, `chatService`) | ❌ Never |
| Repositories (`MockAgentRepository`, `MongoAgentRepository`) | ✅ Yes — this is their sole job |
| `RepositoryFactory` | ✅ Reads `USE_MOCK_DB`, selects the implementation |
| `container.js` (DI root) | ✅ Wires repositories into services via injection |

---

## 🔮 Future Scope


### Near-term (v1.1)
- [ ] **Authentication** — JWT-based login / registration; agents become user-scoped
- [ ] **Agent sharing** — public shareable link that clones an agent config
- [ ] **Streaming responses** — stream tokens from OpenAI using SSE instead of waiting for the full reply
- [ ] **File upload** — attach PDFs or images to a chat message (GPT-4o vision)

### Mid-term (v2.0)
- [ ] **Multi-agent workflows** — chain agents together (output of Agent A → input of Agent B)
- [ ] **Custom tool calling** — let agents call user-defined API functions via OpenAI tool use
- [ ] **Token usage dashboard** — per-agent cost tracking with charts (cost per day, per agent)
- [ ] **Conversation branching** — fork a conversation from any message

### Long-term (v3.0)
- [ ] **Marketplace** — community-curated template library with ratings
- [ ] **Fine-tuning integration** — one-click fine-tune on conversation history
- [ ] **Team workspaces** — shared agents, role-based access control
- [ ] **Self-hosted model support** — Ollama / LM Studio / local LLaMA integration
- [ ] **Mobile app** — React Native companion app

---

## 🏛️ Design Decisions

| Decision | Rationale |
|---|---|
| **Clean Architecture** | Swap MongoDB for Postgres or Express for Fastify without touching business logic |
| **Flat conversation schema** | One `Conversation` = one Q&A turn. Simple pagination, no embedded arrays hitting 16 MB limit |
| **No Redux / Zustand** | React hooks + Context are sufficient for this scope. Avoid premature complexity |
| **Retry only on GET** | POST /chat must not retry — sending a prompt twice would generate a duplicate AI response |
| **Templates in frontend config** | Templates are static data; no API call needed to render them |
| **Vite dev proxy** | `/api` → `:5000` eliminates CORS config during development |

---

## 📄 License

MIT © 2026 AI Agent Studio

---

<div align="center">
  Built with ❤️ using React, Express, MongoDB, and OpenAI
</div>
]]>
