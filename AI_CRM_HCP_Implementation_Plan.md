# Implementation Plan — AI-First CRM: HCP Module

**Log Interaction Screen — Technical Assignment (Round 1)**

Prepared by: Vasiyullah
Deadline: 36 hours from receipt
Stack: React + Redux · FastAPI · LangGraph · Groq (gemma2-9b-it) · PostgreSQL

---

## 1. Task Understanding & Approach

The assignment asks for a conceptual and technical design of the "Log Interaction Screen" inside an AI-first CRM for pharmaceutical field representatives visiting Healthcare Professionals (HCPs). The core design challenge is offering two equally capable entry paths into the same underlying data model:

- **Structured form**: a traditional CRM form with dropdowns and fields (HCP, date, interaction type, topics discussed, samples given, sentiment).
- **Conversational chat**: a free-text / natural-language interface where the rep describes the visit in their own words and a LangGraph agent extracts, structures, and persists the same data.

Both paths converge on the same LangGraph agent and the same five tools, which is what makes the system "AI-first" rather than "AI-bolted-on": even the structured form ultimately calls the `log_interaction` tool so that summarization and entity extraction happen consistently regardless of entry mode.

Given the mandatory zero-human-written-code constraint, this plan is written so each phase becomes a self-contained prompt you can hand to Gemini 2.5 Pro or ChatGPT 5.0, review, and commit — rather than typing code by hand.

---

## 2. 36-Hour Execution Timeline

Sequenced backend-first so the LangGraph agent and its tools exist and are independently testable before the UI is wired to them — this de-risks the most technically demanding part of the assignment early.

| Time Block | Phase | Key Activities | Owner Tool |
|---|---|---|---|
| Hr 0–2 | Setup & Planning | Create GitHub repo, folder structure, Groq API key, Postgres/MySQL instance, .env files, README skeleton | Manual + ChatGPT/Gemini |
| Hr 2–7 | Backend Foundations | FastAPI app scaffold, DB schema (HCP, Interaction, Rep, ChatSession), SQLAlchemy models, Alembic migrations, CRUD routes | FastAPI, Postgres |
| Hr 7–16 | LangGraph Agent Core | Build LangGraph graph, define state schema, implement all 5 tools, wire Groq gemma2-9b-it as tool-calling LLM, unit test each tool via script | LangGraph, Groq |
| Hr 16–23 | Frontend – Structured Form | React + Redux Toolkit setup, Inter font, Log Interaction form UI, Redux slices, API integration layer (Axios/RTK Query) | React, Redux |
| Hr 23–28 | Frontend – Chat Interface | Conversational logging UI, streaming/response rendering, toggle between Form ↔ Chat modes, connect to /agent/chat endpoint | React, WebSocket/SSE |
| Hr 28–31 | Integration & Testing | End-to-end test of both modes, edit-interaction flow, error handling, seed demo data (3–4 HCPs) | Postman, Browser |
| Hr 31–33 | Documentation | Finalize README (setup, architecture diagram, .env.example), code comments, push to GitHub | Markdown |
| Hr 33–36 | Video & Submission | Record 10–15 min walkthrough, demo all 5 tools, upload video, submit GitHub + video links via Google Form | Screen recorder |

> **Buffer note:** hours 33–36 are intentionally light so a delay elsewhere in the pipeline doesn't threaten the submission deadline.

---

## 3. System Architecture

### 3.1 High-Level Flow

- React (Redux Toolkit) UI → REST/SSE calls to FastAPI → FastAPI routes into a LangGraph agent graph.
- The LangGraph agent holds conversation + task state, decides which tool to call (`log_interaction`, `edit_interaction`, `get_hcp_profile`, `schedule_followup`, `compliance_sentiment_check`), and calls Groq's gemma2-9b-it for language understanding/generation at each node.
- Tools read/write PostgreSQL via SQLAlchemy; results flow back through the agent to the UI as structured JSON (for the form) or a chat reply (for the conversational mode).

### 3.2 Repository Layout

See [Section 6](#6-proposed-directory-structure) for the full annotated tree.

---

## 4. Database Schema (PostgreSQL / MySQL)

| Table | Key Fields | Notes |
|---|---|---|
| `hcp` | id, name, specialty, hospital, phone, email, prescribing_tier | Master data for healthcare professionals |
| `rep` (user) | id, name, email, role, territory | Field representative logging the interaction |
| `interaction` | id, hcp_id, rep_id, channel(form/chat), interaction_type, summary, raw_notes, sentiment, samples_given, created_at, updated_at | Core log table written by log_interaction / edit_interaction tools |
| `followup` | id, interaction_id, due_date, action, status | Created by schedule_followup tool |
| `chat_session` | id, rep_id, hcp_id, messages(JSON), agent_state(JSON) | Stores LangGraph conversation state for the chat mode |

---

## 5. LangGraph Agent & Tool Design

### 5.1 Role of the Agent

The LangGraph agent is the single orchestration layer sitting between the rep and the CRM's data. It maintains a typed state object (current HCP, in-progress interaction draft, conversation history) across turns, routes each user message or form submission to the correct tool node, and uses gemma2-9b-it to translate between unstructured human language and the structured records the CRM needs. Functionally, it acts as a digital co-pilot: a rep can either fill boxes on a screen or simply say "Met Dr. Sharma today, discussed the new cardiology trial data, she wants samples next week" and the agent produces the same clean database record either way.

### 5.2 The Five Tools

| Tool | Purpose | LLM Role |
|---|---|---|
| **1. log_interaction** | Capture a new HCP interaction from structured fields or free-text/voice-style chat input and persist it to the database. | gemma2-9b-it extracts entities (HCP name, date, topic, samples given, sentiment) and writes a concise call-note summary. |
| **2. edit_interaction** | Modify an existing logged interaction (correct a field, add detail, retract a note) by interaction ID. | LLM parses the natural-language edit request ("change the meeting date to yesterday") into a structured diff/patch. |
| **3. get_hcp_profile** | Retrieve an HCP's profile, prescribing history, and past interaction timeline before/after a visit. | LLM turns the raw records into a short briefing paragraph for the rep. |
| **4. schedule_followup** | Create a follow-up task/reminder (next visit, sample drop, literature share) tied to an interaction. | LLM infers suggested follow-up date/action from the interaction context if not explicitly stated. |
| **5. compliance_sentiment_check** | Screen the logged interaction text for compliance-sensitive language (off-label claims, promised incentives) and tag overall sentiment. | LLM classifies sentiment (positive/neutral/negative) and flags compliance risk phrases for review. |

#### Tool Deep Dive — `log_interaction`

- Input: either structured JSON from the form, or raw free text from the chat.
- Step 1 (LLM): gemma2-9b-it performs entity extraction — HCP name/ID, date, interaction type (visit/call/email), topics, materials/samples shared.
- Step 2 (LLM): the model generates a concise 2–3 sentence call-note summary and a sentiment tag.
- Step 3 (tool code): validated record is written to the `interaction` table via SQLAlchemy; the tool returns the created record + a confirmation message for the UI.

#### Tool Deep Dive — `edit_interaction`

- Input: an interaction_id plus either explicit field changes (form) or a natural-language edit instruction (chat), e.g. "actually it was Dr. Mehta, not Dr. Sharma."
- Step 1 (LLM): parses the instruction into a structured patch (field → new value), grounded against the existing record fetched from the DB so the model isn't guessing at unmentioned fields.
- Step 2 (tool code): applies the patch with an UPDATE, stamps updated_at, and (optionally) keeps a lightweight audit trail of the previous value for compliance traceability.
- Step 3: returns the updated record so the UI (form or chat) can reflect the change immediately.

---

## 6. Proposed Directory Structure

```
ai-crm-hcp-module/
├── README.md
├── .gitignore
├── .env.example                     # GROQ_API_KEY, DATABASE_URL, etc. (no real secrets committed)
├── docker-compose.yml               # optional: spins up postgres + backend + frontend together
│
├── backend/
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── main.py                      # FastAPI app entrypoint
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py                # env/settings loader (pydantic-settings)
│   │   ├── database.py              # SQLAlchemy engine + session
│   │   │
│   │   ├── models/                  # SQLAlchemy ORM models
│   │   │   ├── hcp.py
│   │   │   ├── rep.py
│   │   │   ├── interaction.py
│   │   │   ├── followup.py
│   │   │   └── chat_session.py
│   │   │
│   │   ├── schemas/                 # Pydantic request/response schemas
│   │   │   ├── hcp.py
│   │   │   ├── interaction.py
│   │   │   ├── followup.py
│   │   │   └── chat.py
│   │   │
│   │   ├── routers/                 # FastAPI route handlers
│   │   │   ├── hcp_routes.py
│   │   │   ├── interaction_routes.py    # /interactions (structured form path)
│   │   │   ├── agent_routes.py          # /agent/chat (conversational path)
│   │   │   └── followup_routes.py
│   │   │
│   │   └── agent/                   # LangGraph agent lives here
│   │       ├── graph.py             # graph definition, nodes, edges, entrypoint
│   │       ├── state.py             # typed AgentState schema
│   │       ├── llm.py               # Groq client wrapper (gemma2-9b-it, llama-3.3-70b-versatile fallback)
│   │       │
│   │       └── tools/
│   │           ├── log_interaction.py
│   │           ├── edit_interaction.py
│   │           ├── get_hcp_profile.py
│   │           ├── schedule_followup.py
│   │           └── compliance_sentiment_check.py
│   │
│   ├── alembic/
│   │   └── versions/                # DB migration scripts
│   │
│   ├── scripts/
│   │   └── seed_demo_data.py        # loads 3–4 sample HCPs + reps for the demo video
│   │
│   └── tests/
│       ├── test_log_interaction.py
│       ├── test_edit_interaction.py
│       ├── test_get_hcp_profile.py
│       ├── test_schedule_followup.py
│       └── test_compliance_sentiment_check.py
│
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js                # (or CRA equivalent)
    │
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css                 # Google Inter font import + base styles
        │
        ├── store/
        │   ├── store.js               # Redux store config
        │   └── slices/
        │       ├── interactionsSlice.js
        │       ├── hcpsSlice.js
        │       ├── chatSessionSlice.js
        │       └── uiSlice.js         # loading/error/mode-toggle state
        │
        ├── api/
        │   ├── axiosClient.js
        │   ├── interactionsApi.js
        │   ├── hcpsApi.js
        │   └── agentApi.js            # /agent/chat calls (SSE/polling)
        │
        ├── components/
        │   ├── LogInteractionScreen/
        │   │   ├── LogInteractionScreen.jsx   # parent: holds Form ↔ Chat toggle
        │   │   ├── ModeToggle.jsx
        │   │   │
        │   │   ├── StructuredForm/
        │   │   │   ├── InteractionForm.jsx
        │   │   │   ├── HcpSelect.jsx
        │   │   │   └── SamplesInput.jsx
        │   │   │
        │   │   └── ChatInterface/
        │   │       ├── ChatWindow.jsx
        │   │       ├── ChatBubble.jsx
        │   │       └── ChatInputBar.jsx
        │   │
        │   ├── HcpSidebar/
        │   │   ├── HcpProfileCard.jsx         # renders get_hcp_profile output
        │   │   └── InteractionHistory.jsx
        │   │
        │   └── common/
        │       ├── Button.jsx
        │       ├── Loader.jsx
        │       └── Toast.jsx
        │
        └── hooks/
            ├── useInteractions.js
            └── useAgentChat.js
```

**Rationale for the split:**
- `backend/app/agent/tools/` isolates each of the 5 required tools into its own file — easy to unit test individually and easy to point to in the video walkthrough.
- `routers/interaction_routes.py` vs `routers/agent_routes.py` mirrors the two entry modes at the API layer, even though both ultimately call the same tools.
- `frontend/components/LogInteractionScreen/` mirrors the same Form/Chat split on the UI side, with a shared `HcpSidebar` so both modes show live HCP context.

---

## 7. README.md Outline

- Project title & one-paragraph summary of the AI-first CRM HCP module.
- Architecture diagram (simple ASCII or embedded image) showing React → FastAPI → LangGraph → Groq → DB.
- Setup instructions: clone, backend venv + pip install, frontend npm install, .env values needed (GROQ_API_KEY, DATABASE_URL).
- How to run: backend (uvicorn), frontend (npm run dev), and how to seed demo HCP data.
- A short section per tool describing what it does (mirrors Section 5.2 above).
- Known limitations / what would be added with more time.

---

## 8. Video Recording Plan (10–15 min)

| Time | Segment |
|---|---|
| 0:00–2:00 | Task recap in your own words: objective, why AI-first, tech choices |
| 2:00–5:00 | Frontend walkthrough: structured form end-to-end, then the same interaction logged via chat |
| 5:00–11:00 | Demo each of the 5 tools firing (log, edit, get profile, schedule follow-up, compliance/sentiment check) — show the LangGraph trace/logs if possible |
| 11:00–13:30 | Code structure tour: backend agent folder, one tool file, the Redux store |
| 13:30–15:00 | Wrap-up: what you learned, trade-offs made under the 36-hour constraint |

---

## 9. Final Submission Checklist

- [ ] GitHub repo with `/frontend` and `/backend` folders
- [ ] README.md — project overview, architecture, setup & run steps
- [ ] `.env.example` (Groq API key placeholder, DB URL — never commit real keys)
- [ ] Structured form logging works end-to-end
- [ ] Conversational chat logging works end-to-end
- [ ] All 5 LangGraph tools demonstrated working
- [ ] Edit Interaction flow demonstrated
- [ ] 10–15 min video recorded and uploaded
- [ ] Google Form submitted with both links

**Submit via:** https://forms.gle/XdvLNBJkbdVDGADM8 (GitHub repo link + video link, submitted separately as requested)
