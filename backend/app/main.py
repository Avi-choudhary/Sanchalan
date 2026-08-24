# FastAPI application entry point & CORS configuration

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router
from app.config import PROJECT_NAME, VERSION, API_PREFIX

app = FastAPI(title=PROJECT_NAME, version=VERSION)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the master router
app.include_router(api_router, prefix=API_PREFIX)
