from pathlib import Path
import os

from dotenv import load_dotenv
from sqlalchemy import URL, make_url

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

database_url = os.getenv("DATABASE_URL")

if database_url:
    # Render / Neon production connection
    DATABASE_URL = make_url(database_url).set(drivername="postgresql+psycopg")
else:
    # Local development connection
    DATABASE_URL = URL.create(
        drivername="postgresql+psycopg",
        username=os.getenv("POSTGRES_USER"),
        password=os.getenv("POSTGRES_PASSWORD"),
        host=os.getenv("POSTGRES_HOST", "localhost"),
        port=int(os.getenv("POSTGRES_PORT", "5432")),
        database=os.getenv("POSTGRES_DB"),
    )
