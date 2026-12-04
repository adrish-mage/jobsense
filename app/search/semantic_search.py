
from functools import lru_cache

from fastembed import TextEmbedding
from sqlalchemy import func, select, union_all

from app.db import SessionLocal
from app.models import Job

MODEL_NAME = "BAAI/bge-small-en-v1.5"
BGE_QUERY_PREFIX = (
    "Represent this sentence for searching relevant passages: "
)
RRF_K = 60
CANDIDATE_LIMIT = 100


@lru_cache(maxsize=1)
def get_embedding_model():
    return TextEmbedding(MODEL_NAME)


def semantic_search(
    query: str,
    limit: int = 10,
    offset: int = 0,
    remote: bool | None = None,
    location: str | None = None,
):
    query = query.strip()

    if not query:
        return {"total": 0, "results": []}
    if not 1 <= limit <= 100:
        raise ValueError("limit must be between 1 and 100")

    if offset < 0:
        raise ValueError("offset must be non-negative")

    model = get_embedding_model()
    query_vector = list(
        model.embed([f"{BGE_QUERY_PREFIX}{query}"])
    )[0].tolist()

    filters = []

    if remote is not None:
        filters.append(Job.remote.is_(remote))

    if location:
        filters.append(
            Job.location.ilike(f"%{location.strip()}%")
        )

    distance = Job.embedding.cosine_distance(query_vector)

    semantic = (
        select(
            Job.id.label("job_id"),
            func.row_number()
            .over(order_by=(distance, Job.id))
            .label("rank"),
        )
        .where(Job.embedding.is_not(None), *filters)
        .order_by(distance, Job.id)
        .limit(CANDIDATE_LIMIT)
        .cte("semantic")
    )

    search_query = func.websearch_to_tsquery("english", query)

    title_vector = func.to_tsvector("english", Job.title)
    description_vector = func.to_tsvector(
        "english", func.coalesce(Job.description, "")
    )

    title_match = title_vector.op("@@")(search_query)
    description_match = description_vector.op("@@")(search_query)

    title_rank = func.ts_rank_cd(title_vector, search_query)
    description_rank = func.ts_rank_cd(
        description_vector, search_query
    )

    keyword = (
        select(
            Job.id.label("job_id"),
            func.row_number()
            .over(
                order_by=(
                    title_rank.desc(),
                    description_rank.desc(),
                    Job.id,
                )
            )
            .label("rank"),
        )
        .where(
            title_match | description_match,
            *filters,
        )
        .order_by(
            title_rank.desc(),
            description_rank.desc(),
            Job.id,
        )
        .limit(CANDIDATE_LIMIT)
        .cte("keyword")
    )

    combined = union_all(
        select(
            semantic.c.job_id,
            (1.0 / (RRF_K + semantic.c.rank)).label("score"),
        ),
        select(
            keyword.c.job_id,
            (1.0 / (RRF_K + keyword.c.rank)).label("score"),
        ),
    ).cte("combined")

    fused = (
        select(
            combined.c.job_id,
            func.sum(combined.c.score).label("rrf_score"),
        )
        .group_by(combined.c.job_id)
        .order_by(func.sum(combined.c.score).desc())
        .cte("fused")
    )

    statement = (
        select(Job, fused.c.rrf_score)
        .join(fused, Job.id == fused.c.job_id)
        .order_by(fused.c.rrf_score.desc(), Job.id)
        .offset(offset)
        .limit(limit)
    )

    with SessionLocal() as session:
        total = session.scalar(
            select(func.count()).select_from(fused)
        ) or 0

        results = session.execute(statement).all()

        formatted_results = [
            {
                "id": job.id,
                "title": job.title,
                "company": job.company,
                "location": job.location,
                "description": job.description,
                "skills": job.skills,
                "remote": job.remote,
                "rrf_score": round(float(score), 6),
            }
            for job, score in results
        ]

    return {
        "total": total,
        "results": formatted_results,
    }