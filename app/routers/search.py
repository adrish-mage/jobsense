from fastapi import APIRouter

from app.schemas.job import JobSearchRequest
from app.search.semantic_search import semantic_search

router = APIRouter(prefix="/api", tags=["Search"])


@router.post("/search")
def search_jobs(request: JobSearchRequest):
    search_result = semantic_search(
        query=request.query,
        limit=request.limit,
        offset=request.offset,
        remote=request.remote,
        location=request.location,
    )

    results = search_result["results"]

    return {
        "query": request.query,
        "total": search_result["total"],
        "count": len(results),
        "limit": request.limit,
        "offset": request.offset,
        "results": results,
    }