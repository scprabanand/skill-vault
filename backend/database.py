# database.py
# MongoDB Atlas connection using Motor (async driver)

import motor.motor_asyncio
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import logging
from config import settings

# Configure logging
logging.basicConfig(level=getattr(logging, settings.LOG_LEVEL))
logger = logging.getLogger(__name__)

# MongoDB configuration from settings
MONGODB_URI = settings.MONGODB_URI
DATABASE_NAME = settings.DATABASE_NAME

# Initialize Motor client
client = motor.motor_asyncio.AsyncIOMotorClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=10000,
)

# Get database reference
db = client[DATABASE_NAME]


async def check_db_connection() -> bool:
    """
    Verify MongoDB connection on startup.
    Returns True if connected, raises exception otherwise.
    """
    try:
        # The ping command is cheap and does not require auth.
        await client.admin.command('ping')
        logger.info(f"✅ MongoDB connected successfully to database: {DATABASE_NAME}")
        return True
    except (ConnectionFailure, ServerSelectionTimeoutError) as e:
        logger.error(f"❌ MongoDB connection failed: {str(e)}")
        raise ConnectionFailure(
            f"Could not connect to MongoDB at {MONGODB_URI}. "
            "Check your connection string and network access."
        ) from e


async def close_db_connection():
    """Close MongoDB connection gracefully on shutdown."""
    client.close()
    logger.info("MongoDB connection closed.")


def get_database():
    """Dependency injection for FastAPI routes."""
    return db
