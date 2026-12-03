from app.db import Base, engine
from app.models import Job

with engine.begin() as connection:
    connection.exec_driver_sql(
        "CREATE EXTENSION IF NOT EXISTS vector"
    )

Base.metadata.create_all(engine)

print("Database schema initialized.")