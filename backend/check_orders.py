import asyncio
from sqlalchemy import text
from app.db.database import engine

async def check():
    try:
        async with engine.connect() as conn:
            res = await conn.execute(text("SELECT t.typname, e.enumlabel FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname LIKE 'payment%'"))
            print("Enums:", res.fetchall())
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(check())
