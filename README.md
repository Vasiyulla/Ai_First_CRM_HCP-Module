# AI-First CRM for Healthcare

A modern, AI-powered Customer Relationship Management (CRM) platform tailored for medical representatives. This CRM eliminates tedious manual data entry by allowing reps to log interactions, extract insights (sentiment, topics, samples), and schedule follow-ups entirely through a conversational AI assistant.

---

## 🌟 Key Features

- **AI-Powered Data Entry**: Chat with the AI assistant to log meetings. The LLM automatically extracts the summary, sentiment (positive/neutral/negative), discussed topics, and samples handed out.
- **Real-Time Synchronization**: Any interaction logged or follow-up scheduled via the chat is immediately reflected in the auditing dashboard without manual page reloads.
- **Intelligent Auditing Dashboard**: A fully responsive, scrollable history screen that displays beautifully formatted past interactions and a kanban-style list of pending follow-ups.
- **Agentic AI Workflow**: Built using LangGraph, the backend AI can decide which tools to execute based on user intent (e.g., retrieving an HCP's profile vs. scheduling a new follow-up).
- **Responsive Premium UI**: Built with a sleek, enterprise-grade glassmorphism design that looks perfect on desktops, tablets, and mobile devices.

---

## 🏗️ Architecture & Tech Stack

### Frontend
- **Framework**: React.js with Vite
- **State Management**: Redux Toolkit (for managing chat sessions, interactions, and follow-ups)
- **Routing**: React Router DOM
- **Styling**: Pure CSS (Custom Design System with responsive Grid/Flexbox layouts)

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite with SQLAlchemy ORM and Alembic for migrations
- **AI Agent**: LangGraph & LangChain 
- **LLM Provider**: Groq (Model: `llama-3.3-70b-versatile`)
- **Validation**: Pydantic

---

## 🔄 Data Flow & Workflow

1. **User Input**: The user types a message in the Chat Interface (e.g., *"I just met Dr. Smith. We discussed the new Prodo-X drug. He was very positive. I gave him 5 samples. Schedule a follow-up for next Tuesday."*)
2. **API Request**: The frontend dispatches this message to the backend `/api/agent/chat` endpoint.
3. **Agentic Processing (LangGraph)**: 
   - The LLM processes the natural language and detects that the user wants to log an interaction AND schedule a follow-up.
   - It formats the extracted parameters (Sentiment: Positive, Topics: [Prodo-X], Samples: [5 Prodo-X]) and triggers the internal `log_interaction` tool.
   - It then triggers the `schedule_followup` tool.
4. **Database Persistence**: The FastAPI backend executes these tools, persisting the normalized data into the SQLite database via SQLAlchemy.
5. **Real-time UI Update**: The backend replies to the frontend indicating that tools were successfully used. The Redux slice silently triggers a background refresh (`fetchInteractions` and `fetchFollowups`). The History Dashboard and Structured Form are instantly updated without any UI flickering.

---

## 🚀 Getting Started

Follow these instructions to run the project on your local machine.

### Prerequisites
- **Node.js** (v16+)
- **Python** (v3.9+)
- A **Groq API Key** (for the AI Agent)

### 1. Backend Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv env
   # On Windows:
   .\env\Scripts\activate
   # On macOS/Linux:
   source env/bin/activate
   ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up your Environment Variables:
   - Copy the `.env.example` file and rename it to `.env`.
   - Add your Groq API key:
     ```env
     GROQ_API_KEY=your_groq_api_key_here
     ```
5. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   *The backend will now be running on `http://localhost:8000`.*

### 2. Frontend Setup

1. Open a **new** terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will now be running on `http://localhost:5173` (or the port specified by Vite).*

---

## 📁 Project Structure Overview

```text
SIH/Assignment/
├── backend/
│   ├── app/
│   │   ├── agent/       # LangGraph AI agent setup & tool definitions
│   │   ├── api/         # FastAPI route controllers
│   │   ├── models/      # SQLAlchemy database models
│   │   ├── schemas/     # Pydantic validation schemas
│   │   └── database.py  # SQLite database connection setup
│   ├── main.py          # FastAPI application entry point
│   ├── requirements.txt # Python dependencies
│   └── .env             # API Keys (Not committed)
│
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios API client setup
│   │   ├── components/  # React Components (ChatWindow, History, Navbar, etc.)
│   │   ├── store/       # Redux Toolkit slices (Interactions, Followups, Chat)
│   │   ├── App.jsx      # Main Application Router
│   │   └── index.css    # Global Design System & Responsive Layouts
│   └── package.json     # Node.js dependencies
└── README.md            # You are here!
```

---

## 💡 Usage Guide

1. **Log an Interaction**: On the home screen, you can manually type into the structured form, OR simply talk to the AI Chat on the right. Tell it who you met and what happened.
2. **Review Extracted Data**: Watch as the AI automatically structures your conversational data into meaningful business metrics.
3. **View Dashboard**: Click on the **History** tab in the top navigation to view your "Auditing Dashboard". Here you can review all past interactions with their sentiment badges, and manage your scheduled follow-ups.
