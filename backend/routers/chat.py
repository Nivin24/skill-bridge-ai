from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from pydantic import BaseModel
from models.user import User
from models.session import Session, Message
from core.database import get_db
from core.auth import get_current_user
from services.ai_service import stream_chat_response
import json

router = APIRouter()

MAX_QUESTIONS = 5


class SendMessageRequest(BaseModel):
    session_id: int
    content: str


@router.post("/send")
async def send_message(
    req: SendMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.messages))
        .where(Session.id == req.session_id, Session.user_id == current_user.id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.status == "completed":
        raise HTTPException(status_code=400, detail="Session already completed")

    user_msg = Message(session_id=session.id, role="user", content=req.content)
    db.add(user_msg)
    session.question_count += 1
    await db.flush()

    ai_messages = [
        {"role": m.role, "content": m.content}
        for m in sorted(session.messages, key=lambda x: x.id)
        if m.id != user_msg.id
    ] + [{"role": "user", "content": req.content}]

    async def generate():
        collected = []
        # ← No await here — stream_chat_response is an async generator
        async for chunk in stream_chat_response(
            messages=ai_messages,
            user_name=current_user.name,
            location=current_user.location,
            goal=current_user.goal,
        ):
            collected.append(chunk)
            yield f"data: {json.dumps({'chunk': chunk})}\n\n"

        full_text = "".join(collected)

        async with db.begin_nested():
            db.add(Message(
                session_id=session.id,
                role="assistant",
                content=full_text,
            ))

        yield f"data: {json.dumps({'done': True, 'question_count': session.question_count})}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")


@router.post("/send-sync")
async def send_message_sync(
    req: SendMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.messages))
        .where(Session.id == req.session_id, Session.user_id == current_user.id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    user_msg = Message(session_id=session.id, role="user", content=req.content)
    db.add(user_msg)
    session.question_count += 1
    await db.flush()

    ai_messages = [
        {"role": m.role, "content": m.content}
        for m in sorted(session.messages, key=lambda x: x.id)
    ]

    full_text = []
    # ← No await here either
    async for chunk in stream_chat_response(
        messages=ai_messages,
        user_name=current_user.name,
        location=current_user.location,
        goal=current_user.goal,
    ):
        full_text.append(chunk)

    reply = "".join(full_text)
    db.add(Message(session_id=session.id, role="assistant", content=reply))

    return {
        "reply": reply,
        "question_count": session.question_count,
        "ready_for_passport": session.question_count >= MAX_QUESTIONS,
    }