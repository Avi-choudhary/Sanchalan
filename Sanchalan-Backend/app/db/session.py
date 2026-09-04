"""Database connection management with resilient standalone fallback."""

import logging
from typing import Optional
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.config import DATABASE_URL

logger = logging.getLogger(__name__)

Base = declarative_base()

_engine = None
_SessionLocal = None
_db_available: Optional[bool] = None


def get_engine():
    """Initializes and returns SQLAlchemy engine lazily."""
    global _engine
    if _engine is None:
        try:
            _engine = create_engine(
                DATABASE_URL,
                pool_pre_ping=True,
                pool_size=5,
                max_overflow=10,
                connect_args={"connect_timeout": 3},
            )
        except Exception as e:
            logger.warning(f"Could not create database engine with URL {DATABASE_URL}: {e}")
            _engine = None
    return _engine


def is_database_connected() -> bool:
    """Tests if the database is actively reachable."""
    global _db_available
    if _db_available is not None:
        return _db_available

    engine = get_engine()
    if engine is None:
        _db_available = False
        return False

    try:
        from sqlalchemy import text
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        _db_available = True
        logger.info("Successfully connected to PostgreSQL database.")
        return True
    except Exception as e:
        logger.warning(f"PostgreSQL database not available: {e}. Running in standalone GeoJSON fallback mode.")
        _db_available = False
        return False


def get_db_connection():
    """Returns a direct database connection if available, or None."""
    if not is_database_connected():
        return None
    try:
        engine = get_engine()
        return engine.connect()
    except Exception as e:
        logger.warning(f"Failed to acquire DB connection: {e}")
        return None


def get_db():
    """FastAPI dependency for obtaining database session."""
    global _SessionLocal
    if not is_database_connected():
        yield None
        return

    if _SessionLocal is None:
        _SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=get_engine())

    db = _SessionLocal()
    try:
        yield db
    finally:
        db.close()
