from sqlalchemy import Integer, ForeignKey, Text, JSON, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
from core.database import Base


class Passport(Base):
    __tablename__ = "passports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), index=True)
    session_id: Mapped[int] = mapped_column(Integer, ForeignKey("sessions.id"), unique=True)
    summary: Mapped[str] = mapped_column(Text)
    skills: Mapped[list] = mapped_column(JSON)          # [{name, description, confidence}]
    opportunities: Mapped[list] = mapped_column(JSON)   # [{title, income, type}]
    share_token: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user: Mapped["User"] = relationship("User", back_populates="passport")  # noqa
    session: Mapped["Session"] = relationship("Session", back_populates="passport")  # noqa