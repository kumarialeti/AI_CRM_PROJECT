# AI-First CRM HCP Module

This repository contains the completion of the "AI-First CRM HCP Module" assignment.
It is an advanced CRM system designed for Medical Representatives to log interactions with Healthcare Professionals (HCPs) using a dual-modality approach: Traditional Form setup and an AI-powered conversational interface.

## Tech Stack
-   **Frontend:** React (Vite), Redux Toolkit, Vanilla CSS (Premium & Dynamic Aesthetic), Lucide React (Icons), Google Inter Font.
-   **Backend:** Python, FastAPI, SQLAlchemy, PostgreSQL (via Docker).
-   **AI Layer:** LangGraph, Langchain, Groq API (gemma2-9b-it).

## System Architecture

The application is split into two independent nodes:
1.  **Frontend (React):** Communicates with the backend REST API via Axios. Redux manages the global state for interactions and chat histories. Features a split-view dynamic interface for manual and AI-assisted data entry.
2.  **Backend (FastAPI):** Controls business logic and database persistence. Routes AI requests to a **LangGraph Agent** which acts as an autonomous routing unit utilizing predefined tools to extract, alter, and parse data.

## LangGraph Tools Explained

The LangGraph Agent acts autonomously and decides which of the following 5 integrated tools to use based on the conversational input from the Medical Representative:

1.  `log_interaction`: Extracts `doctor_name`, `discussion_topic`, and optionally `medicines_discussed` and `notes` from natural language. Commits the new interaction to the PostgreSQL database.
2.  `edit_interaction`: Modifies existing logs for a specified doctor if the user requests an alteration or correction.
3.  `get_interaction`: Retrieves and formats recent discussion histories when a Medical Representative needs context prior to a meeting.
4.  `schedule_followup`: Automatically parses requested schedule timelines and saves them to a follow-up table for the target HCP.
5.  `generate_report`: Compiles an overarching markdown report summarizing general or doctor-specific interactions.

## Setup and Running Instructions

### 1. Environment variables
Create a `.env` file in the root directory via the provided template (`.env.template`).
Insert your `GROQ_API_KEY`. The database URL defaults to the Docker Postgres instance.

### 2. Database Setup (Docker)
Assuming Docker is installed, start the PostgreSQL container:
```bash
docker-compose up -d
```

### 3. Backend Setup
Create a Python virtual environment and run the FastAPI server:
```bash
cd backend
python -m venv venv
# Activate the environment:
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
*Note: The backend runs natively on port 8000.*

### 4. Frontend Setup
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```

### 5. Application URL
Access the UI via your localhost Vite address (usually `http://localhost:5173`).
