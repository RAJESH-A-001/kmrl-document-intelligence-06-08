# KMRL Document Intelligence — Debugging Progress

## Completed Fixes

### 1. Document Upload — FIXED
**File:** `frontend/src/services/api.ts` (`uploadDocument`)
**Bug:** The upload call manually set `headers: { 'Content-Type': 'multipart/form-data' }`
on the axios POST. This omits the required `boundary=...` parameter that the browser
normally generates automatically for a `FormData` body. Without the boundary, the
backend's multipart parser cannot split the request body into fields, so `file`,
`title`, `department`, `document_type` never bind correctly on the FastAPI side.

**Fix:** Removed the manual header entirely. Axios v1 (confirmed via
`frontend/package.json`, `axios: ^1.18.1`) automatically detects a `FormData` payload
and clears/sets `Content-Type` itself (with the correct boundary) as long as it isn't
overridden. The instance-level default (`Content-Type: application/json`) is also
correctly bypassed by axios for `FormData` bodies.

```diff
- const { data } = await api.post<Document>('/documents/upload', formData, {
-   headers: { 'Content-Type': 'multipart/form-data' },
- })
+ const { data } = await api.post<Document>('/documents/upload', formData)
```

Backend route (`backend/routes/documents.py`) was verified already correct —
`File(...)` + `Form(...)` params match the frontend's FormData fields exactly, and
`python-multipart` is present in `requirements.txt`. No backend changes were needed.

### 2. AI Chatbot (RAG) — FIXED (config)
**File:** `backend/.env`
**Bug:** `GEMINI_API_KEY` was entirely absent from `backend/.env` (only
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` were set).
`utils/config.py`'s `Settings.gemini_configured` property is `False` whenever the key
is empty, and `routes/chat.py::_require_chat_ready()` explicitly returns
`503 Service Unavailable — "AI Chat unavailable. Configure GEMINI_API_KEY in backend/.env."`
in that case. This matches the reported symptom exactly.

**Fix:** Added a `GEMINI_API_KEY` line to `backend/.env`:
```
GEMINI_API_KEY=PASTE_YOUR_GEMINI_API_KEY_HERE
```
**Action required from you:** replace `PASTE_YOUR_GEMINI_API_KEY_HERE` with a real
Google Gemini API key (from https://aistudio.google.com/apikey). I can't generate or
retrieve one myself — this is the one manual step needed before the chatbot will work.

## Modified Files
- `frontend/src/services/api.ts` — removed manual multipart Content-Type header
- `backend/.env` — added `GEMINI_API_KEY` placeholder line

## Static Review Performed (no bugs found — confirmed correct as reported)
- `backend/routes/documents.py` — upload route, multipart params match frontend
- `backend/services/document_service.py` — full pipeline: storage upload → parse →
  classify → summarize/keywords → indexing (embeddings) → knowledge graph extraction,
  all correctly gated on `gemini_configured` so upload still succeeds even without a
  Gemini key (RAG/search just won't have embeddings yet)
- `backend/services/indexing_service.py` — chunk → embed_batch → insert into
  `document_chunks`, batched at 50/request
- `backend/services/retrieval_service.py` — embeds query, calls `match_document_chunks`
  RPC with matching parameter names (`query_embedding`, `match_threshold`,
  `match_count`), joins document names
- `backend/database/schema.sql` — `match_document_chunks` SQL function signature
  matches the RPC call exactly (vector(768), same param names/order)
- `backend/services/chat_service.py` — `ask()` correctly persists user/assistant
  messages, retrieves chunks, calls `answer_from_context`, computes confidence
- `backend/services/gemini_service.py` — `_configure()` correctly raises
  `GeminiNotConfigured` when key is missing; `embed_text`/`embed_batch`/
  `answer_from_context` all call `_configure()` first
- `backend/main.py` — CORS + router wiring correct, `/api` prefix matches frontend
  `VITE_API_BASE_URL` default of `/api`
- `backend/requirements.txt` — `python-multipart`, `google-generativeai==0.8.4`,
  `supabase==2.11.0` all present and consistent with imports used

## Remaining Issues
1. **`GEMINI_API_KEY` placeholder must be replaced with a real key** — this is the
   only remaining blocker for the chatbot (and for AI-assisted classification/
   summarization/keyword-extraction/entity-graph features during upload, which are
   optional enhancements gated the same way).
2. **End-to-end runtime test not yet performed in this environment.** This sandbox has
   no network egress (`bash_tool` network disabled) and no Python dependencies
   installed (`pip install` requires PyPI access), so I could not actually boot the
   FastAPI server or hit real Supabase/Gemini endpoints to confirm the full pipeline
   live. All fixes are verified via static code review — the two bugs matched the
   handover's root-cause analysis exactly, and no other issues surfaced during review
   of every file in the upload → parse → chunk → embed → index → retrieve → Gemini →
   response chain.

## Next Debugging Steps (for you, in an environment with network access)
1. Add a real Gemini API key to `backend/.env`.
2. `pip install -r backend/requirements.txt` (backend) and `npm install` (frontend).
3. Run backend: `uvicorn main:app --reload` from `backend/`.
4. Run frontend: `npm run dev` from `frontend/`.
5. Upload a sample doc from `sample-docs/` via the UI — confirm it reaches
   `status: completed` (check the Documents page / Supabase `documents` table).
6. Confirm rows appear in `document_chunks` with non-null `embedding` — this
   verifies chunking + embeddings were stored.
7. Ask the chatbot a question about the uploaded doc's content — confirm it returns
   a grounded answer with sources instead of the "could not find this information"
   fallback or a 503.
8. If any step fails, the error will be far more specific now that both root-cause
   bugs are fixed — re-run with backend logs visible (`LOG_LEVEL=INFO`) and share the
   traceback if something unexpected comes up.
