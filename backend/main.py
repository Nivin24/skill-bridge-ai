from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from core.database import create_tables
from routers import users, sessions, chat, passport, opportunities
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting SkillBridge API...")
    await create_tables()
    yield
    logger.info("Shutting down SkillBridge API...")


app = FastAPI(
    title="SkillBridge AI",
    description="Universal Economic Passport — Skill Discovery API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(sessions.router, prefix="/api/sessions", tags=["Sessions"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(passport.router, prefix="/api/passport", tags=["Passport"])
app.include_router(opportunities.router, prefix="/api/opportunities", tags=["Opportunities"])


@app.get("/health")
async def health():
    return {"status": "ok", "service": "SkillBridge API"}