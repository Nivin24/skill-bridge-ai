import httpx
import json
import re
import logging
from core.config import get_settings

settings = get_settings()
logger = logging.getLogger(__name__)

OPENROUTER_API_URL = "https://api.openrouter.ai/v1/chat/completions"
MODEL = "deepseek/deepseek-r1:free"  # free + capable, good fallback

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

Until instructed to generate passport, ask warm discovery questions only."""


def get_headers():
    return {
        "Authorization": f"Bearer {settings.openrouter_api_key}",
        "Content-Type": "application/json",
        # "HTTP-Referer": "https://skillbridge.ai",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "SkillBridge AI",
    }


async def stream_chat_response(messages, user_name, location, goal):
    system = SYSTEM_PROMPT + f"\n\nUser profile: Name={user_name}, Location={location}, Goal={goal}"

    payload = {
        "model": MODEL,
        "stream": True,
        "messages": [{"role": "system", "content": system}] + messages,
    }

    async with httpx.AsyncClient(timeout=60) as client:
        async with client.stream("POST", OPENROUTER_API_URL, headers=get_headers(), json=payload) as resp:
            if resp.status_code != 200:
                text = await resp.text()
                logger.error(f"OpenRouter error {resp.status_code}: {text}")
                raise Exception(f"OpenRouter failed")
            async for line in resp.aiter_lines():
                if not line.startswith("data: "):
                    continue
                data = line[6:]
                if data == "[DONE]":
                    break
                try:
                    chunk = json.loads(data)
                    choices = chunk.get("choices", [])
                    if choices:
                        delta = choices[0].get("delta", {})
                        text = delta.get("content", "")
                        if text:
                            yield text
                except Exception:
                    continue


async def generate_passport(messages, user_name, location, goal):
    system = SYSTEM_PROMPT + f"\n\nUser profile: Name={user_name}, Location={location}, Goal={goal}"

    passport_instruction = {
        "role": "user",
        "content": """Based on our conversation, generate an Economic Passport.

OUTPUT RULES — CRITICAL:
- Output ONLY a JSON object. Nothing else.
- Do NOT write any explanation or text outside the JSON.
- Do NOT use markdown or code fences.
- Your entire response must start with { and end with }

Use this exact structure:
{
  "summary": "one sentence about this person's economic potential",
  "skills": [
    {"name": "skill name", "description": "short marketable description", "confidence": 0.9},
    {"name": "skill name", "description": "short marketable description", "confidence": 0.85},
    {"name": "skill name", "description": "short marketable description", "confidence": 0.8}
  ],
  "opportunities": [
    {"title": "opportunity title", "income": "estimated income range", "type": "local"},
    {"title": "opportunity title", "income": "estimated income range", "type": "remote"},
    {"title": "opportunity title", "income": "estimated income range", "type": "business"}
  ]
}

JSON RESPONSE:"""
    }

    payload = {
        "model": MODEL,
        "stream": False,
        "messages": [{"role": "system", "content": system}] + messages + [passport_instruction],
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(OPENROUTER_API_URL, headers=get_headers(), json=payload)
        resp.raise_for_status()
        data = resp.json()

    raw = data["choices"][0]["message"]["content"].strip()
    logger.info(f"OpenRouter passport raw (first 300): {raw[:300]}")

    raw = re.sub(r"^```json\s*", "", raw)
    raw = re.sub(r"^```\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)
    raw = raw.strip()

    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if match:
        raw = match.group(0)

    try:
        result = json.loads(raw)
        if not all(k in result for k in ["summary", "skills", "opportunities"]):
            raise ValueError(f"Missing required keys. Got: {list(result.keys())}")
        logger.info(f"OpenRouter passport generated with {len(result['skills'])} skills")
        return result
    except json.JSONDecodeError as e:
        logger.error(f"OpenRouter JSON parse failed. Raw: {raw}")
        raise ValueError(f"OpenRouter returned invalid JSON: {e}")