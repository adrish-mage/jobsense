from fastembed import TextEmbedding
from sqlalchemy import select

from app.db import SessionLocal
from app.models import Job


MODEL_NAME = "BAAI/bge-small-en-v1.5"
BATCH_SIZE = 100


def prepare_job_text(job: Job) -> str:
    return f"""
    Job Title: {job.title}
    Company: {job.company}
    Location: {job.location or ""}
    Skills: {job.skills or ""}
    Description: {job.description}
    """


def main():
    model = TextEmbedding(MODEL_NAME)

    with SessionLocal() as session:
        jobs = session.scalars(
            select(Job).where(Job.embedding.is_(None))
        ).all() # only select jobs with no embeddings

        print(f"Jobs awaiting embeddings: {len(jobs)}")

        for start in range(0, len(jobs), BATCH_SIZE):
            batch = jobs[start:start + BATCH_SIZE]

            texts = [prepare_job_text(job) for job in batch]
            vectors = list(model.embed(texts, batch_size=8)) # creates one vector per job

            for job, vector in zip(batch, vectors):
                job.embedding = vector.tolist()

            session.commit() #saves a batch of 100 jobs

            print(
                f"Embedded {min(start + BATCH_SIZE, len(jobs))}"
                f"/{len(jobs)} jobs"
            )

    print("Embedding generation complete.")


if __name__ == "__main__":
    main()