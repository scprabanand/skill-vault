# architect.py
# Module B: AI Career Architect — LLM-powered task generation

from openai import AsyncOpenAI
from pydantic import BaseModel, Field, ValidationError
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from datetime import datetime, timedelta
from typing import List
import json
import logging
from config import settings

logger = logging.getLogger(__name__)

# Initialize Groq client
client = AsyncOpenAI( api_key=settings.GROQ_API_KEY, base_url="https://api.groq.com/openai/v1" )

# ── System Prompt ──────────────────────────────────────────────────────────────

CAREER_ARCHITECT_PROMPT = """You are an expert career coach and roadmap architect.

Your task: Given a long-term career goal, break it down into 5-7 concrete, actionable short-term tasks that build toward that goal.

RULES:
1. Each task must be specific, measurable, and achievable within 1-8 weeks
2. Tasks should progress logically from foundational knowledge to advanced skills
3. Include a mix of learning (courses, reading) and doing (projects, challenges)
4. Each task must be time-bound with a realistic deadline_days value (7-60 days from today)
5. Return ONLY a JSON object with a "tasks" array — no markdown, no explanation, no conversational text

OUTPUT FORMAT (strict JSON):
{
  "tasks": [
    {
      "title": "Concise task name (max 120 chars)",
      "description": "What to accomplish and why it matters (10-500 chars)",
      "deadline_days": 14
    }
  ]
}

VALIDATION:
- title: 3-120 characters
- description: 10-500 characters  
- deadline_days: integer between 7 and 60
- Array must contain exactly 5-7 tasks

Return valid JSON only. No other text."""


# ── Task generation models ─────────────────────────────────────────────────────

class GeneratedTask(BaseModel):
    """Individual task from LLM response."""
    title: str = Field(..., min_length=3, max_length=120)
    description: str = Field(..., min_length=10, max_length=500)
    deadline_days: int = Field(..., ge=7, le=60, description="Days from today until deadline")


class TasksResponse(BaseModel):
    """LLM response wrapper."""
    tasks: List[GeneratedTask] = Field(..., min_length=5, max_length=7)


# ── LLM generation with retry logic ───────────────────────────────────────────

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=8),
    retry=retry_if_exception_type((json.JSONDecodeError, ValidationError, ValueError))
)
async def generate_tasks_from_goal(goal: str) -> List[GeneratedTask]:
    """
    Call OpenAI to generate a task roadmap from a career goal.
    
    Args:
        goal: Long-term career aspiration (e.g. "Become a Machine Learning Engineer")
        
    Returns:
        List[GeneratedTask]: Validated task objects
        
    Raises:
        ValueError: If LLM returns invalid structure after retries
        json.JSONDecodeError: If response is not valid JSON
        ValidationError: If tasks don't match schema
    """
    
    logger.info(f"Generating roadmap for goal: {goal}")
    
    try:
        response = await client.chat.completions.create(
            model="llama-3.1-70b-versatile",  # Fast and cost-effective
            response_format={"type": "json_object"},  # Enforce JSON mode
            temperature=0.7,  # Balanced creativity
            messages=[
                {"role": "system", "content": CAREER_ARCHITECT_PROMPT},
                {"role": "user", "content": f"Career Goal: {goal}"}
            ]
        )
        
        raw_content = response.choices[0].message.content
        logger.debug(f"LLM raw response: {raw_content}")
        
        # Parse JSON
        parsed = json.loads(raw_content)
        
        # Validate against Pydantic model
        validated = TasksResponse(**parsed)
        
        logger.info(f"✅ Generated {len(validated.tasks)} tasks for goal: {goal}")
        return validated.tasks
        
    except json.JSONDecodeError as e:
        logger.error(f"❌ LLM returned invalid JSON: {e}")
        raise ValueError(f"LLM response was not valid JSON: {str(e)}")
    
    except ValidationError as e:
        logger.error(f"❌ LLM response failed Pydantic validation: {e}")
        raise ValueError(f"LLM response structure invalid: {str(e)}")
    
    except Exception as e:
        logger.error(f"❌ Unexpected error in task generation: {e}")
        raise


# ── Convert generated tasks to ShortTermTask format ───────────────────────────

def convert_to_short_term_tasks(generated_tasks: List[GeneratedTask]) -> List[dict]:
    """
    Convert LLM-generated tasks to ShortTermTaskCreate-compatible dicts.
    
    Args:
        generated_tasks: Validated tasks from LLM
        
    Returns:
        List of dicts ready for ShortTermTaskCreate model
    """
    tasks = []
    now = datetime.utcnow()
    
    for task in generated_tasks:
        # Calculate deadline from deadline_days
        deadline = now + timedelta(days=task.deadline_days)
        
        tasks.append({
            "title": task.title,
            "description": task.description,
            "deadline": deadline.isoformat(),
            "status": "Pending"
        })
    
    return tasks


# ── Test function for development ─────────────────────────────────────────────

async def test_architect():
    """Test the architect with a sample goal."""
    test_goal = "Become a Blockchain Security Researcher"
    
    try:
        tasks = await generate_tasks_from_goal(test_goal)
        print(f"✅ Generated {len(tasks)} tasks:")
        for i, task in enumerate(tasks, 1):
            print(f"\n{i}. {task.title}")
            print(f"   Desc: {task.description}")
            print(f"   Due in: {task.deadline_days} days")
        
        # Test conversion
        converted = convert_to_short_term_tasks(tasks)
        print(f"\n✅ Converted to ShortTermTask format:")
        print(json.dumps(converted, indent=2, default=str))
        
    except Exception as e:
        print(f"❌ Test failed: {e}")


if __name__ == "__main__":
    import asyncio
    asyncio.run(test_architect())
