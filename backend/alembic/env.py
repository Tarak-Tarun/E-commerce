import os
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from sqlalchemy.ext.asyncio import AsyncEngine

from alembic import context

# this is the Alembic Config object, which provides
# access to the values within the .ini file for use later.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name:
    fileConfig(config.config_file_name)

# add your model's MetaData object here
# for 'autogenerate' support
# from myapp import mymodel
# target_metadata = mymodel.Base.metadata
# target_metadata = None

# Add backend to sys.path for Alembic to find app modules
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import Base from app.db.database
from app.db.database import Base
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well. By skipping the Engine use you
    avoids fetching the database `version()` or
    any other runtime information Database connection details
    for this mode come from the URL in the config file.

    """
    url = config.get_main_option("sqlalchemy.url")
    if url:
        url = url.replace("+asyncpg", "") # Use sync driver for migrations
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,  # Compare types for autogenerate
        # Add version_table_schema if your version table is not in public schema
        # version_table_schema="alembic",
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this mode we need an Engine which connects to the database;
    a connection is established via the URL specified in the config file.

    """
    # Use DATABASE_URL from environment variables for connection
    db_url = os.environ.get("DATABASE_URL")
    if not db_url:
        raise Exception("DATABASE_URL environment variable not set for Alembic")

    # Ensure the sync driver is used for migrations
    db_url = db_url.replace("+asyncpg", "")

    connectable = AsyncEngine(
        db_url,
        poolclass=pool.NullPool,
        future=True,
        # Disable prepared statement cache for compatibility with Supabase pooler (transaction mode).
        # This is same setting as in app/db/database.py
        connect_args={
            "prepared_statement_cache_size": 0,
            "statement_cache_size": 0,
        }
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,  # Compare types for autogenerate
            # version_table_schema="alembic",
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
