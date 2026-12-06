
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.search import router as search_router
from app.routers.jobs import router as jobs_router


app = FastAPI(
    title="JobSense API",
    description="Semantic job search powered by embeddings and PostgreSQL.",
    version="1.0.0",
)

origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search_router)
app.include_router(jobs_router)


@app.get("/")
def root():
    return {"message": "JobSense API is running"}
