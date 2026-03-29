import google.generativeai as genai
import json
import re
import logging
from core.config import get_settings

settings = get_settings()
logger = logging.getLogger(__name__)

genai.configure(api_key=settings.gemini_api_key)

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

IMPORTANT RULES:
- Ask ONLY ONE question at a time
- Keep responses short (1-2 sentences max)
- NEVER generate skills, summary, or opportunities unless explicitly asked
- Do NOT generate the passport unless explicitly instructed

Until instructed to generate passport, ask warm discovery questions only."""


def get_model():
    return genai.GenerativeModel("models/gemini-2.0-flash")


def format_messages(messages: list[dict]) -> str:
    formatted = ""
    for msg in messages:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        formatted += f"{role.upper()}: {content}\n"
    return formatted


async def stream_chat_response(messages, user_name, location, goal):
    model = get_model()
    system = SYSTEM_PROMPT + f"\n\nUser profile: Name={user_name}, Location={location}, Goal={goal}"
    prompt = system + "\n\nCONVERSATION SO FAR:\n" + format_messages(messages)

    try:
        response = model.generate_content(prompt, stream=True)
        for chunk in response:
            if chunk.text:
                yield chunk.text
    except Exception as e:
        logger.error(f"Gemini failed: {e}")
        yield "⚠️ Switching AI provider..."
        raise e


async def generate_passport(messages, user_name, location, goal):
    model = get_model()

    conversation = format_messages(messages)

    prompt = f"""User profile: Name={user_name}, Location={location}, Goal={goal}

CONVERSATION:
{conversation}

TASK: Based on the conversation above, generate an Economic Passport.

OUTPUT RULES — VERY IMPORTANT:
- Output ONLY a JSON object. Nothing else.
- Do NOT write any explanation, greeting, or text outside the JSON.
- Do NOT use markdown or code fences.
- Your entire response must start with {{ and end with }}

Use this exact structure:
{{
  "summary": "one sentence about this person's economic potential",
  "skills": [
    {{"name": "skill name", "description": "short marketable description", "confidence": 0.9}},
    {{"name": "skill name", "description": "short marketable description", "confidence": 0.85}},
    {{"name": "skill name", "description": "short marketable description", "confidence": 0.8}}
  ],
  "opportunities": [
    {{"title": "opportunity title", "income": "estimated income range", "type": "local"}},
    {{"title": "opportunity title", "income": "estimated income range", "type": "remote"}},
    {{"title": "opportunity title", "income": "estimated income range", "type": "business"}}
  ]
}}

JSON RESPONSE:"""

    logger.info("Sending passport prompt to Gemini...")

    # ✅ FIX: wrap API call here
    try:
        response = model.generate_content(prompt)
        raw = response.text.strip()
    except Exception as e:
        logger.error(f"Gemini passport failed: {e}")
        raise ValueError("Gemini unavailable")

    logger.info(f"Gemini raw response (first 300 chars): {raw[:300]}")

    # Clean markdown
    raw = re.sub(r"^```json\s*", "", raw)
    raw = re.sub(r"^```\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)
    raw = raw.strip()

    # Extract JSON
    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if match:
        raw = match.group(0)

    # ✅ Parse safely
    try:
        result = json.loads(raw)
        if not all(k in result for k in ["summary", "skills", "opportunities"]):
            raise ValueError(f"Missing required keys. Got: {list(result.keys())}")

        logger.info(f"Passport generated successfully with {len(result['skills'])} skills")
        return result

    except json.JSONDecodeError as e:
        logger.error(f"Gemini JSON parse failed. Raw response: {raw}")
        raise ValueError(f"Gemini returned invalid JSON: {e}")