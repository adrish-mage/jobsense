# JobSense

A semantic job search platform built with Python, FastAPI, PostgreSQL, and pgvector.

## Dataset

- **Source:** [LinkedIn Job Postings Dataset](https://www.kaggle.com/datasets/arshkon/linkedin-job-postings)
- **Raw records:** 123,849
- **Valid records:** 122,099
- **Deduplication:** Unique `job_id`
- **Currently imported:** 4,000 jobs

## Data Pipeline

1. Load job postings from CSV.
2. Remove records with missing or invalid required fields.
3. Normalize text and remove HTML tags.
4. Deduplicate using the original job ID.
5. Convert timestamps and remote-work indicators.
6. Map and attach job skills.
7. Insert records into PostgreSQL in batches.

## Database

- PostgreSQL 17
- SQLAlchemy 2.0
- pgvector
- Embedding dimension: 384 (MiniLM)

Embeddings will be generated in the next development phase.

## Frontend

The React/Vite frontend lives in `frontend/` and connects to the FastAPI API at
`http://127.0.0.1:8000` by default.

Start the backend from the repository root (with dependencies installed and the
PostgreSQL database available):

```powershell
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

In a separate terminal, start the frontend:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

To build the frontend for production, run `npm run build` from `frontend/`.