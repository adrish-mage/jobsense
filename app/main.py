from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.search import router as search_router
from app.routers.jobs import router as jobs_router

app = FastAPI(
    title="JobSense API",
    description="Semantic job search powered by embeddings and PostgreSQL.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://YOUR-VERCEL-DOMAIN.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search_router)
app.include_router(jobs_router)


@app.get("/")
def root():
    return {"message": "JobSense API is running"}