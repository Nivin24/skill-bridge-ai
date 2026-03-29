from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from models.user import User
from models.session import Session
from models.passport import Passport
from core.database import get_db
from core.auth import get_current_user
from services.ai_service import generate_passport
from datetime import datetime, timezone
import secrets

router = APIRouter()


@router.post("/generate/{session_id}", status_code=201)
async def generate_passport_endpoint(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Load session + messages
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.messages))
        .where(Session.id == session_id, Session.user_id == current_user.id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Check passport doesn't already exist
    existing = await db.execute(select(Passport).where(Passport.session_id == session_id))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Passport already generated for this session")

    if session.question_count < 3:
        raise HTTPException(status_code=400, detail="Not enough conversation to generate passport (need at least 3 exchanges)")

    ai_messages = [
        {"role": m.role, "content": m.content}
        for m in sorted(session.messages, key=lambda x: x.id)
    ]

    passport_data = await generate_passport(
        messages=ai_messages,
        user_name=current_user.name,
        location=current_user.location,
        goal=current_user.goal,
    )

    share_token = secrets.token_urlsafe(32)
    passport = Passport(
        user_id=current_user.id,
        session_id=session_id,
        summary=passport_data["summary"],
        skills=passport_data["skills"],
        opportunities=passport_data["opportunities"],
        share_token=share_token,
    )
    db.add(passport)
    session.status = "completed"
    session.completed_at = datetime.now(timezone.utc)

    return {
        "id": passport.id,
        "summary": passport.summary,
        "skills": passport.skills,
        "opportunities": passport.opportunities,
        "share_token": share_token,
    }


@router.get("/me")
async def get_my_passports(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Passport)
        .where(Passport.user_id == current_user.id)
        .order_by(Passport.created_at.desc())
    )
    passports = result.scalars().all()
    return [
        {
            "id": p.id,
            "summary": p.summary,
            "skills": p.skills,
            "opportunities": p.opportunities,
            "share_token": p.share_token,
            "created_at": p.created_at.isoformat(),
        }
        for p in passports
    ]


@router.get("/share/{token}")
async def get_shared_passport(token: str, db: AsyncSession = Depends(get_db)):
    """Public endpoint — no auth required."""
    result = await db.execute(select(Passport).where(Passport.share_token == token))
    passport = result.scalar_one_or_none()
    if not passport:
        raise HTTPException(status_code=404, detail="Passport not found")

    # Load user name
    user_result = await db.execute(select(User).where(User.id == passport.user_id))
    user = user_result.scalar_one()

    return {
        "user_name": user.name,
        "summary": passport.summary,
        "skills": passport.skills,
        "opportunities": passport.opportunities,
        "created_at": passport.created_at.isoformat(),
    }