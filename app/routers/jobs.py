
from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from app.db import SessionLocal
from app.models import Job

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


@router.get("/{job_id}")
def get_job(job_id: int):
    with SessionLocal() as session:
        job = session.scalar(
            select(Job).where(Job.id == job_id)
        )

        if job is None:
            raise HTTPException(
                status_code=404,
                detail="Job not found",
            )

        return {
            "id": job.id,
            "source_job_id": job.source_job_id,
            "title": job.title,
            "company": job.company,
            "location": job.location,
            "description": job.description,
            "skills": job.skills,
            "remote": job.remote,
            "posted_at": job.posted_at,
        }
