from pathlib import Path
import pandas as pd

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# Find CSV files in the data directory
csv_files = list(DATA_DIR.rglob("*.csv"))

print("CSV files found:")
for file in csv_files:
    print(file)

df = pd.read_csv("data/postings.csv")
print("Shape:", df.shape)
print("\nColumns:")
print(df.columns.tolist())

print("\nData types:")
print(df.dtypes)

print("\nNull values:")
print(df.isnull().sum())

print("\nDescription length:")
print(df["description"].dropna().str.len().describe())

print("\nTop 20 locations:")
print(df["location"].value_counts().head(20))

print("\nFive random rows:")
print(df.sample(5))


# Remote status distribution
print("\n--- Remote status ---")
print(df["remote_allowed"].value_counts(dropna=False))

# Work type distribution
print("\n--- Work type ---")
print(df["formatted_work_type"].value_counts(dropna=False))

# Experience level distribution
print("\n--- Experience level ---")
print(df["formatted_experience_level"].value_counts(dropna=False))

# Timestamp samples
print("\n--- Listed time samples ---")
print(df["listed_time"].head(10))

# Duplicate job IDs
print("\n--- Duplicate job IDs ---")
print("Duplicates:", df["job_id"].duplicated().sum())

# Short descriptions
print("\n--- Short descriptions ---")
description_lengths = df["description"].dropna().str.strip().str.len()
print("Descriptions under 50 characters:",
      (description_lengths < 50).sum())

# Skills dataset structure
skills_df = pd.read_csv(DATA_DIR / "jobs" / "job_skills.csv")
print("\n--- Job skills dataset ---")
print("Shape:", skills_df.shape)
print("Columns:", skills_df.columns.tolist())
print(skills_df.head())


# 1. Posting timestamp analysis
print("\n--- Posting dates ---")

posted_dates = pd.to_datetime(
    df["listed_time"],
    unit="ms",
    utc=True
)

print("Earliest posting:", posted_dates.min())
print("Latest posting:", posted_dates.max())
print("Sample converted dates:")
print(posted_dates.head())

# 2. Skills relationship analysis
print("\n--- Skills relationship ---")

print("Total skill records:", len(skills_df))
print("Unique jobs with skills:", skills_df["job_id"].nunique())
print("Unique skill abbreviations:", skills_df["skill_abr"].nunique())

print("Duplicate job-skill pairs:",
      skills_df.duplicated(subset=["job_id", "skill_abr"]).sum())

# Check whether every skills record refers to a known job
orphan_skills = ~skills_df["job_id"].isin(df["job_id"])

print("Skills records with unknown job IDs:", orphan_skills.sum())

# Number of skills associated with each job
skills_per_job = skills_df.groupby("job_id")["skill_abr"].count()

print("\nSkills per job:")
print(skills_per_job.describe())

# Most frequently occurring skill abbreviations
print("\nTop 20 skill abbreviations:")
print(skills_df["skill_abr"].value_counts().head(20))

# 3. Inspect the skill abbreviation mapping
print("\n--- Skills mapping file ---")

skill_mapping = pd.read_csv(DATA_DIR / "mappings" / "skills.csv")

print("Shape:", skill_mapping.shape)
print("Columns:", skill_mapping.columns.tolist())
print(skill_mapping.head(10))

# 4. Check company name quality
print("\n--- Company name quality ---")
print("Missing company names:", df["company_name"].isna().sum())
print("Empty company names:",
      df["company_name"].fillna("").str.strip().eq("").sum())
