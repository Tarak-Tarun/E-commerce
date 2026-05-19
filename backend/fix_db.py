import asyncio
from sqlalchemy import text
from app.db.database import engine, Base
from app.models.user import User

async def check_schema():
    async with engine.connect() as conn:
        print("Checking tables...")
        result = await conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"))
        tables = [row[0] for row in result.fetchall()]
        print(f"Tables: {tables}")
        
        if 'users' in tables:
            print("Checking 'users' columns...")
            result = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'"))
            columns = [row[0] for row in result.fetchall()]
            print(f"Columns: {columns}")
            
            missing_cols = {
                'hashed_password': 'VARCHAR NOT NULL',
                'role': "VARCHAR DEFAULT 'user' NOT NULL",
                'is_active': 'BOOLEAN DEFAULT TRUE NOT NULL',
                'is_verified': 'BOOLEAN DEFAULT FALSE NOT NULL',
                'created_at': 'TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL',
                'updated_at': 'TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL'
            }
            
            for col, definition in missing_cols.items():
                if col not in columns:
                    print(f"Missing '{col}'! Adding it...")
                    await conn.execute(text(f"ALTER TABLE users ADD COLUMN {col} {definition}"))
                    await conn.commit()
                    print(f"Added '{col}'")

if __name__ == "__main__":
    asyncio.run(check_schema())
