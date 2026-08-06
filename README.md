# KMRL Document Intelligence Platform

Enterprise AI-powered Document Intelligence Platform for **Kochi Metro Rail Limited (KMRL)** — Smart India Hackathon SIH25080.

## Architecture Overview

```
React (Vite)  →  FastAPI  →  Supabase PostgreSQL + pgvector  →  Gemini API
     │              │                    │
  Dashboard    Document Parser      Embeddings / RAG
  Doc Library  Intelligence         Storage Bucket
  AI Search    Classification
```

### Data Flow (Upload → Searchable)

1. User uploads PDF/DOCX/TXT via React frontend
2. FastAPI validates file and stores raw file in Supabase Storage
3. PyMuPDF/python-docx extracts page-aware text
4. Document classified (rule-based now; Gemini in Phase 3)
5. Text chunked with page metadata (Phase 2)
6. Embeddings stored in pgvector (Phase 2)
7. Intelligence layers run: deadlines, conflicts, relationships (Phase 3+)
8. Dashboard aggregates stats from Supabase

## Project Structure

```
kmrl-document-intelligence/
├── frontend/                 # React + Vite + Tailwind
│   └── src/
│       ├── components/       # Layout, UI components
│       ├── pages/            # Route pages
│       ├── services/         # Axios API client
│       ├── types/            # TypeScript interfaces
│       └── utils/
├── backend/
│   ├── main.py               # FastAPI app entry
│   ├── routes/               # API route modules
│   ├── services/             # Business logic
│   ├── models/schemas.py     # Pydantic models
│   ├── database/             # Supabase client + schema.sql
│   └── utils/
└── README.md
```

## Prerequisites

- Node.js 18+
- Python 3.11+
- Supabase project (PostgreSQL + Storage)
- Google Gemini API key (Phase 2+)

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run `backend/database/schema.sql` in the SQL Editor
3. Create a Storage bucket named `documents` (private)
4. Copy Project URL and Service Role Key

### 2. Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit .env with your Supabase credentials
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open http://localhost:5173

## API Endpoints (Phase 1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/health` | Service health + config status |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/documents` | List documents (filter/search) |
| GET | `/api/documents/{id}` | Get document details |
| POST | `/api/documents/upload` | Upload & process document |
| DELETE | `/api/documents/{id}` | Delete document |

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service role key (server only) |
| `SUPABASE_STORAGE_BUCKET` | Yes | Storage bucket name (default: documents) |
| `GEMINI_API_KEY` | Phase 2+ | Google Gemini API key |
| `CORS_ORIGINS` | No | Allowed frontend origins |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | No | API base URL (default uses Vite proxy) |

## Implementation Phases

- [x] **Phase 1** — Dashboard, upload, parsing, Supabase, document library
- [ ] **Phase 2** — Chunking, embeddings, pgvector search, Gemini RAG
- [ ] **Phase 3** — Contradictions, deadlines, classification
- [ ] **Phase 4** — Knowledge graph, versions, executive brief, auth

## Demo Testing (Phase 1)

1. Start backend and frontend
2. Go to **Settings** — verify Supabase shows "Configured"
3. Go to **Documents** → Upload a PDF/DOCX/TXT
4. Confirm status = `completed`, type auto-classified, page count shown
5. Go to **Dashboard** — see totals and category chart update

## License

Smart India Hackathon 2025 — KMRL Team Project
