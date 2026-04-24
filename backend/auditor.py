# auditor.py
# Module C: NLP Verification Engine — Web scraping + entity extraction

import httpx
import spacy
from bs4 import BeautifulSoup
from datetime import datetime
from typing import Optional, Dict, Any
from urllib.parse import urlparse
import logging
import re

logger = logging.getLogger(__name__)

# Load SpaCy model (ensure 'python -m spacy download en_core_web_sm' was run)
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    logger.error("SpaCy model 'en_core_web_sm' not found. Run: python -m spacy download en_core_web_sm")
    nlp = None


# ── Web Scraper ────────────────────────────────────────────────────────────────

async def scrape_submission(url: str, timeout: int = 15) -> str:
    """
    Fetch and extract raw text from a submitted URL.
    
    Args:
        url: The proof URL submitted by student
        timeout: Request timeout in seconds
        
    Returns:
        str: Cleaned text content (up to 4000 chars)
        
    Raises:
        httpx.HTTPError: On connection/HTTP errors
        ValueError: On invalid URL
    """
    
    # Validate URL
    parsed = urlparse(url)
    if not parsed.scheme or not parsed.netloc:
        raise ValueError(f"Invalid URL format: {url}")
    
    logger.info(f"Scraping URL: {url}")
    
    # Browser-like headers to avoid basic bot detection
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "DNT": "1",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1"
    }
    
    async with httpx.AsyncClient(
        timeout=timeout,
        follow_redirects=True,
        headers=headers
    ) as client:
        try:
            response = await client.get(url)
            response.raise_for_status()
        except httpx.HTTPStatusError as e:
            logger.error(f"HTTP {e.response.status_code} for URL: {url}")
            raise
        except httpx.TimeoutException:
            logger.error(f"Timeout fetching URL: {url}")
            raise
        except httpx.RequestError as e:
            logger.error(f"Network error fetching URL: {url} — {e}")
            raise
    
    # Parse HTML and extract text
    soup = BeautifulSoup(response.text, "lxml")
    
    # Remove script, style, nav, footer, header tags
    for tag in soup(["script", "style", "nav", "footer", "header", "iframe", "noscript"]):
        tag.decompose()
    
    # Get text and clean
    raw_text = soup.get_text(separator=" ", strip=True)
    
    # Collapse whitespace
    cleaned = re.sub(r'\s+', ' ', raw_text).strip()
    
    # Limit to 4000 chars to avoid token limits
    text = cleaned[:4000]
    
    logger.info(f"Scraped {len(text)} chars from {url}")
    return text


# ── NLP Entity Extraction ─────────────────────────────────────────────────────

def extract_entities_spacy(text: str) -> Dict[str, Optional[str]]:
    """
    Extract Student Name, Task Title, and Completion Date using SpaCy NER.
    
    Args:
        text: Raw scraped text
        
    Returns:
        Dict with keys: studentName, taskTitle, completionDate
    """
    
    if not nlp:
        logger.error("SpaCy model not loaded — cannot extract entities")
        return {"studentName": None, "taskTitle": None, "completionDate": None}
    
    doc = nlp(text[:2000])  # Limit to first 2000 chars for performance
    
    # Collect entities by type
    entities = {
        "PERSON": [],
        "ORG": [],
        "DATE": [],
        "PRODUCT": [],
        "WORK_OF_ART": []
    }
    
    for ent in doc.ents:
        if ent.label_ in entities:
            entities[ent.label_].append(ent.text.strip())
    
    # Heuristics for mapping to our fields
    student_name = entities["PERSON"][0] if entities["PERSON"] else None
    
    # Task title — prefer ORG (e.g. "Coursera"), fallback to PRODUCT/WORK_OF_ART
    task_title = (
        entities["ORG"][0] if entities["ORG"] 
        else entities["PRODUCT"][0] if entities["PRODUCT"]
        else entities["WORK_OF_ART"][0] if entities["WORK_OF_ART"]
        else None
    )
    
    completion_date = entities["DATE"][0] if entities["DATE"] else None
    
    logger.info(f"SpaCy extracted: name={student_name}, title={task_title}, date={completion_date}")
    
    return {
        "studentName": student_name,
        "taskTitle": task_title,
        "completionDate": completion_date,
        "raw_entities": entities  # For audit logging
    }


def extract_entities_llm(text: str, task_title: str) -> Dict[str, Optional[str]]:
    """
    Fallback: Use LLM to extract entities when SpaCy confidence is low.
    
    This is a placeholder — integrate OpenAI if needed for Module C+.
    For now, returns None to signal SpaCy-only extraction.
    """
    logger.warning("LLM extraction not yet implemented — using SpaCy only")
    return {"studentName": None, "taskTitle": None, "completionDate": None}


# ── Verification Logic ─────────────────────────────────────────────────────────

def verify_proof(
    extracted: Dict[str, Optional[str]],
    expected_student_name: str,
    expected_task_title: str,
    url: str
) -> tuple[bool, str, int]:
    """
    Compare extracted entities against expected values.
    
    Args:
        extracted: Dict from extract_entities_spacy()
        expected_student_name: User's name from MongoDB
        expected_task_title: Task title from MongoDB
        url: Original proof URL (for context-aware checks)
        
    Returns:
        Tuple of (is_valid: bool, reason: str, confidence: int)
    """
    
    student_name = extracted.get("studentName")
    task_title = extracted.get("taskTitle")
    completion_date = extracted.get("completionDate")
    
    # Name matching (fuzzy)
    name_match = False
    if student_name:
        # Case-insensitive partial match
        name_lower = student_name.lower()
        expected_lower = expected_student_name.lower()
        # Check if any part of the name matches
        name_parts = expected_lower.split()
        name_match = any(part in name_lower for part in name_parts if len(part) > 2)
    
    # Title matching (keyword-based)
    title_match = False
    if task_title:
        title_lower = task_title.lower()
        expected_title_lower = expected_task_title.lower()
        # Extract keywords (remove common words)
        stop_words = {"the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for"}
        title_keywords = [w for w in expected_title_lower.split() if w not in stop_words and len(w) > 3]
        # Match if any keyword appears in extracted title
        title_match = any(kw in title_lower for kw in title_keywords)
    
    # Date present (any date is a positive signal)
    date_present = completion_date is not None
    
    # URL-specific heuristics
    domain = urlparse(url).netloc.lower()
    
    # GitHub: check for commit/repo patterns
    if "github.com" in domain:
        if "/commit/" in url or "/commits/" in url:
            # Commit presence is strong signal even without perfect NER
            title_match = True
    
    # Coursera: certificate URLs are strong signals
    if "coursera.org" in domain:
        if "/certificate/" in url or "/verify/" in url:
            date_present = True
    
    # LeetCode: profile URLs
    if "leetcode.com" in domain:
        if student_name and student_name.lower() in url.lower():
            name_match = True
    
    # Calculate confidence score
    confidence = 0
    if name_match:
        confidence += 40
    if title_match:
        confidence += 40
    if date_present:
        confidence += 20
    
    # Decision logic
    is_valid = False
    reason = ""
    
    if name_match and title_match:
        is_valid = True
        reason = f"Name and title match. Confidence: {confidence}%"
    elif name_match and date_present:
        is_valid = True
        reason = f"Name and completion date present. Confidence: {confidence}%"
    elif title_match and ("github.com" in domain or "coursera.org" in domain):
        is_valid = True
        reason = f"Title match + trusted domain ({domain}). Confidence: {confidence}%"
    else:
        reason = f"Insufficient match — name: {name_match}, title: {title_match}, date: {date_present}"
        confidence = max(confidence, 25)  # Minimum confidence for failed attempts
    
    logger.info(f"Verification result: {is_valid} — {reason}")
    
    return is_valid, reason, confidence


# ── Full Audit Pipeline ────────────────────────────────────────────────────────

async def audit_submission(
    url: str,
    expected_student_name: str,
    expected_task_title: str
) -> Dict[str, Any]:
    """
    Complete audit pipeline: scrape → extract → verify.
    
    Args:
        url: Student-submitted proof URL
        expected_student_name: User's name from MongoDB
        expected_task_title: Task title from MongoDB
        
    Returns:
        Dict containing:
        - is_valid: bool
        - reason: str
        - confidence: int (0-100)
        - raw_text: str (truncated)
        - extracted_entities: dict
        - url: str
        
    Raises:
        httpx.HTTPError: On scraping failure
        ValueError: On invalid URL
    """
    
    # Step 1: Scrape
    try:
        raw_text = await scrape_submission(url)
    except Exception as e:
        logger.error(f"Scraping failed for {url}: {e}")
        return {
            "is_valid": False,
            "reason": f"Failed to scrape URL: {str(e)}",
            "confidence": 0,
            "raw_text": "",
            "extracted_entities": {},
            "url": url,
            "error": str(e)
        }
    
    # Step 2: Extract entities
    extracted = extract_entities_spacy(raw_text)
    
    # Step 3: Verify
    is_valid, reason, confidence = verify_proof(
        extracted,
        expected_student_name,
        expected_task_title,
        url
    )
    
    return {
        "is_valid": is_valid,
        "reason": reason,
        "confidence": confidence,
        "raw_text": raw_text[:500],  # Truncate for storage
        "extracted_entities": {
            "studentName": extracted["studentName"],
            "taskTitle": extracted["taskTitle"],
            "completionDate": extracted["completionDate"]
        },
        "url": url,
        "timestamp": datetime.utcnow().isoformat()
    }


# ── Test function ──────────────────────────────────────────────────────────────

async def test_auditor():
    """Test the auditor with sample URLs."""
    
    test_cases = [
        {
            "url": "https://coursera.org/verify/example123",
            "student": "Arjun Mehta",
            "task": "Ethereum Fundamentals"
        },
        {
            "url": "https://github.com/priya/web3-app/commit/abc123",
            "student": "Priya Nair",
            "task": "Web3.js Integration"
        }
    ]
    
    for tc in test_cases:
        print(f"\n{'='*60}")
        print(f"Testing: {tc['url']}")
        print(f"Expected: {tc['student']} — {tc['task']}")
        
        try:
            result = await audit_submission(tc["url"], tc["student"], tc["task"])
            print(f"\n✅ Valid: {result['is_valid']}")
            print(f"📊 Confidence: {result['confidence']}%")
            print(f"💬 Reason: {result['reason']}")
            print(f"🔍 Extracted: {result['extracted_entities']}")
        except Exception as e:
            print(f"❌ Error: {e}")


if __name__ == "__main__":
    import asyncio
    asyncio.run(test_auditor())
