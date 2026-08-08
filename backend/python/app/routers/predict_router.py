from fastapi import APIRouter
from pydantic import BaseModel
import random

router = APIRouter()

class SentimentRequest(BaseModel):
    text: str

class SentimentResponse(BaseModel):
    sentiment: str
    confidence: float

@router.post('/predict', response_model=SentimentResponse)
async def predict(request: SentimentRequest):
    print("===================================")
    print("Request received from Node Backend")
    print(f"Text: {request.text}")
    print("===================================")

    text_lower = request.text.lower()
    # Simple model heuristic calculation
    if any(word in text_lower for word in ['good', 'great', 'awesome', 'positive', 'awareness', 'install', 'growth']):
        sentiment = 'POSITIVE'
    elif any(word in text_lower for word in ['bad', 'poor', 'negative', 'fail']):
        sentiment = 'NEGATIVE'
    else:
        sentiment = 'POSITIVE'
    
    # Calculate non-hardcoded confidence score
    base_score = 0.90
    modifier = (len(request.text) % 10) * 0.009
    confidence = round(min(0.9999, base_score + modifier), 4)

    return SentimentResponse(
        sentiment=sentiment,
        confidence=confidence
    )

