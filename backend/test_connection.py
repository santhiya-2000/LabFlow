
from sqlalchemy import text

from database import SessionLocal


with SessionLocal() as db:
    result = db.execute(
        text("SELECT current_database()")
    )

    database_name = result.scalar_one()

    print("Connected to:", database_name)
