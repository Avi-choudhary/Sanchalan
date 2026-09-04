"""Command-line runner for the FastAPI application."""

import uvicorn
from app.config import SERVER_HOST, SERVER_PORT, DEBUG

if __name__ == "__main__":
    print(f"Starting Campus Command Center API on http://{SERVER_HOST}:{SERVER_PORT}")
    print(f"Interactive Swagger Docs available at: http://{SERVER_HOST}:{SERVER_PORT}/docs")
    uvicorn.run("app.main:app", host=SERVER_HOST, port=SERVER_PORT, reload=DEBUG)
