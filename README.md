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