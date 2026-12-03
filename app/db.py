from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import DATABASE_URL

# Database engine - manages connection between python and PostgreSQL   
engine = create_engine(DATABASE_URL,pool_pre_ping=True)


# Base class for db models - Parent class for db models

class Base(DeclarativeBase):
    pass        

# Session creation - Creates db sessions for queries and transaction

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)
