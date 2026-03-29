from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from models.user import User
from core.database import get_db
from core.auth import get_current_user

router = APIRouter()

# Curated opportunity database (extend with real data sources later)
OPPORTUNITIES_DB = [
    {"id": 1, "title": "Home tiffin / meal delivery", "income": "₹8,000–20,000/mo", "type": "local", "skills": ["cooking", "catering", "food"], "region": "India"},
    {"id": 2, "title": "Event catering service", "income": "₹5,000–15,000/event", "type": "local", "skills": ["cooking", "catering", "events"], "region": "India"},
    {"id": 3, "title": "Bookkeeping for small shops", "income": "₹3,000–8,000/mo", "type": "local", "skills": ["accounting", "finance", "bookkeeping"], "region": "any"},
    {"id": 4, "title": "Community coordinator (NGO)", "income": "₹10,000–18,000/mo", "type": "local", "skills": ["community", "coordination", "networking"], "region": "India"},
    {"id": 5, "title": "Online cooking classes", "income": "$20–60/session", "type": "remote", "skills": ["cooking", "teaching"], "region": "any"},
    {"id": 6, "title": "Food product business", "income": "₹15,000–50,000/mo", "type": "business", "skills": ["cooking", "food", "entrepreneurship"], "region": "India"},
    {"id": 7, "title": "Tailoring & alterations", "income": "₹5,000–15,000/mo", "type": "local", "skills": ["sewing", "tailoring", "craft"], "region": "any"},
    {"id": 8, "title": "Digital data entry", "income": "$5–15/hr", "type": "remote", "skills": ["computer", "typing", "data"], "region": "any"},
    {"id": 9, "title": "Agricultural produce aggregator", "income": "₹12,000–30,000/mo", "type": "business", "skills": ["farming", "agriculture", "logistics"], "region": "India"},
    {"id": 10, "title": "Childcare / day nursery", "income": "₹6,000–14,000/mo", "type": "local", "skills": ["childcare", "teaching", "community"], "region": "any"},
    {"id": 11, "title": "Handicraft sales on Etsy/Amazon", "income": "$200–1,500/mo", "type": "remote", "skills": ["craft", "art", "handmade"], "region": "any"},
    {"id": 12, "title": "Micro-lending facilitator", "income": "Commission-based", "type": "business", "skills": ["finance", "community", "networking"], "region": "any"},
]


@router.get("/")
async def list_opportunities(
    type: str | None = Query(None, description="Filter by type: local, remote, business"),
    skill: str | None = Query(None, description="Filter by skill keyword"),
    limit: int = Query(10, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    opps = OPPORTUNITIES_DB

    if type:
        opps = [o for o in opps if o["type"] == type]
    if skill:
        skill_lower = skill.lower()
        opps = [o for o in opps if any(skill_lower in s for s in o["skills"])]

    return opps[:limit]


@router.get("/recommended")
async def get_recommended(
    skills: str = Query("", description="Comma-separated skill keywords from passport"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return opportunities ranked by match to user's detected skills."""
    if not skills:
        return OPPORTUNITIES_DB[:6]

    keywords = [s.strip().lower() for s in skills.split(",")]

    def score(opp):
        return sum(1 for kw in keywords if any(kw in s for s in opp["skills"]))

    ranked = sorted(OPPORTUNITIES_DB, key=score, reverse=True)
    return ranked[:8]