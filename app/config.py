from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL
import os

# Locate the .env in the project root

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR/".env")

DATABASE_URL = URL.create(
    drivername="postgresql+psycopg", # tells sqlalchemy to use psqcopg 3 driver
    username=os.getenv("POSTGRES_USER"),
    password=os.getenv("POSTGRES_PASSWORD"),
    host="localhost",
    port=int(os.getenv("POSTGRES_PORT", "5432")),
    database=os.getenv("POSTGRES_DB"),
)