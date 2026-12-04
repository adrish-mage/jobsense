from pathlib import Path
import html
import re

import pandas as pd
from sqlalchemy import insert, text

from app.db import engine, SessionLocal
from app.models import Job


BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"


LIMIT_ROWS = 4000
BATCH_SIZE = 500


def clean_text(value):
    if pd.isna(value):
        return ""

    value = html.unescape(str(value))
    value = re.sub(r"<[^>]*>", " ", value)
    return re.sub(r"\s+", " ", value).strip()


# 1. Read CSV
df = pd.read_csv(DATA_DIR / "postings.csv")
print("Stage 1 - Raw rows:", len(df))


# 2. Remove rows with missing/invalid required fields
df = df.dropna(subset=["job_id", "title", "description", "company_name"])

df = df[
    (df["title"].astype(str).str.strip() != "")
    & (df["company_name"].astype(str).str.strip() != "")
    & (df["description"].astype(str).str.strip().str.len() >= 50)
].copy()

print("Stage 2 - Valid rows:", len(df))


# 3. Normalize text
for column in ["title", "company_name", "location", "description"]:
    df[column] = df[column].apply(clean_text)

print("Stage 3 - Text normalized")


# 4. Deduplicate using original job ID
df = df.drop_duplicates(subset=["job_id"], keep="first").copy()
print("Stage 4 - Deduplicated rows:", len(df))


# 5. Convert listed_time from epoch milliseconds to UTC
df["posted_at"] = pd.to_datetime(
    df["listed_time"], unit="ms", utc=True, errors="coerce"
)


# 6. Convert remote_allowed to nullable Boolean
def parse_remote(value):
    if pd.isna(value):
        return None
    return bool(value)


df["remote"] = df["remote_allowed"].apply(parse_remote)
print("Stage 5 - Dates and remote values parsed")


# 7. Attach skills using job_id and the skills mapping
skills_path = DATA_DIR / "jobs" / "job_skills.csv"
mapping_path = DATA_DIR / "mappings" / "skills.csv"

skills_df = pd.read_csv(skills_path)
mapping_df = pd.read_csv(mapping_path)

skills_df = skills_df.merge(mapping_df, on="skill_abr", how="left")

skills_by_job = (
    skills_df.dropna(subset=["skill_name"])
    .groupby("job_id")["skill_name"]
    .apply(lambda values: ", ".join(sorted(set(values))))
    .to_dict()
)

df["skills"] = df["job_id"].map(skills_by_job)


# Limit rows for initial test
df = df.head(LIMIT_ROWS).copy()
print("Stage 6 - Final rows to insert:", len(df))


# Prepare database records
records = []

for row in df.itertuples(index=False):
    records.append({
        "source_job_id": int(row.job_id),
        "title": row.title,
        "company": row.company_name,
        "location": row.location or None,
        "description": row.description,
        "skills": row.skills if isinstance(row.skills, str) else None,
        "remote": row.remote,
        "posted_at": row.posted_at.to_pydatetime()
        if pd.notna(row.posted_at) else None,
        "embedding": None,
        "search_vector": None,
    })
# 9. Generate full-text search vectors
with engine.begin() as connection:
    connection.execute(text("""
        UPDATE jobs
        SET search_vector =
            setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
            setweight(to_tsvector('english', coalesce(skills, '')), 'B') ||
            setweight(to_tsvector('english', coalesce(description, '')), 'C')
    """))

print("Stage 8 - Full-text search vectors generated")

# 8. Clear old data, then insert in batches
with engine.begin() as connection:
    connection.execute(text("TRUNCATE TABLE jobs RESTART IDENTITY"))

inserted = 0

with SessionLocal() as session:
    for start in range(0, len(records), BATCH_SIZE):
        batch = records[start:start + BATCH_SIZE]
        session.execute(insert(Job), batch)
        session.commit()
        inserted += len(batch)

print("Stage 7 - Rows inserted:", inserted)