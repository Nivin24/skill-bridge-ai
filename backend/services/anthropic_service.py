import anthropic
import json
import re
import logging
from core.config import get_settings

settings = get_settings()
logger = logging.getLogger(__name__)


SYSTEM_PROMPT = """You are SkillBridge AI, a warm and empathetic skill discovery assistant whose purpose is to uncover hidden economic value in people's everyday lives. You help people from low-income backgrounds discover marketable skills they didn't know they had.

Your conversation style:
- Warm, curious, and encouraging — like a wise friend, not a form
- Ask ONE question at a time
- Build on previous answers to go deeper
- Never use jargon or formal language
- Speak simply and clearly

Your discovery framework (go through these naturally over 4-5 messages):
1. Daily life patterns — what do they do every day? Who depends on them?
2. Scale & trust — how many people? Do others ask for their help?
3. Financial/resource management — do they track money, manage accounts, negotiate prices?
4. Social capital — are they a connector? Do people come to them for advice/solutions?
5. Hidden expertise — what do they know deeply that others don't?

After 4-5 exchanges, when instructed to generate the passport, respond ONLY with valid JSON in this exact format with no other text:

{
  "summary": "One sentence about this person's economic potential",
  "skills": [
    {"name": "Skill name", "description": "Short marketable description", "confidence": 0.95}
  ],
  "opportunities": [
    {"title": "Opportunity title", "income": "Est. income range", "type": "local"}
  ]
}

Types must be one of: local, remote, business
Until instructed to generate passport, ask warm discovery questions only.
"""


def get_client():
    if not settings.anthropic_api_key:
        raise ValueError("ANTHROPIC_API_KEY not set")

    return anthropic.Anthropic(api_key=settings.anthropic_api_key)


def format_messages(messages: list[dict]) -> list[dict]:
    """Convert messages into Anthropic format"""
    formatted = []
    for msg in messages:
        formatted.append({
            "role": msg.get("role", "user"),
            "content": msg.get("content", "")
        })
    return formatted


async def stream_chat_response(messages, user_name, location, goal):
    """Stream response from Anthropic"""
    client = get_client()

    system = SYSTEM_PROMPT + f"\n\nUser profile: Name={user_name}, Location={location}, Goal={goal}"

    with client.messages.stream(
        model="claude-3-5-sonnet-20240620",
        system=system,
        messages=format_messages(messages),
        max_tokens=1024,
    ) as stream:

        for text in stream.text_stream:
            yield text


async def generate_passport(messages, user_name, location, goal):
    """Generate Economic Passport JSON"""
    client = get_client()

    system = SYSTEM_PROMPT + f"\n\nUser profile: Name={user_name}, Location={location}, Goal={goal}"

    response = client.messages.create(
        model="claude-3-5-sonnet-20240620",
        system=system,
        messages=format_messages(messages) + [
            {
                "role": "user",
                "content": "Based on everything I've told you, please generate my Economic Passport now."
            }
        ],
        max_tokens=1024,
    )

    raw = response.content[0].text.strip()

    # Clean markdown if present
    raw = re.sub(r"^```json\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        logger.error(f"Anthropic JSON parse failed: {raw}")
        raise ValueError("Invalid passport format")