import os
import joblib
import pandas as pd  # <--- MUST HAVE THIS FOR THE DATAFRAME
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

# --- 1. LOAD MODELS ON STARTUP ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))

try:
    sentiment_model = joblib.load(os.path.join(BASE_DIR, 'sentiment_model.joblib'))
    engagement_model = joblib.load(os.path.join(BASE_DIR, 'engagement_model.joblib'))
    print("Models loaded successfully!")
except FileNotFoundError as e:
    print(f"Warning: Model not found. Error: {e}")
    sentiment_model = None
    engagement_model = None


# --- 2. PYDANTIC SCHEMAS ---
class SentimentRequest(BaseModel):
    text: str

class SentimentResponse(BaseModel):
    sentiment: str
    confidence: float

class EngagementRequest(BaseModel):
    likes: float = 0
    views: float = 0
    subscribers: float = 0
    comments: float = 0

class EngagementResponse(BaseModel):
    tier: str
    confidence: float


# --- 3. ENDPOINT 1: SENTIMENT (TEXT) ---
@router.post('/sentiment', response_model=SentimentResponse)
async def predict_sentiment(request: SentimentRequest):
    if not sentiment_model:
        raise HTTPException(status_code=500, detail="Sentiment model not loaded.")

    try:
        prediction = sentiment_model.predict([request.text])[0]
        probabilities = sentiment_model.predict_proba([request.text])[0]
        
        sentiment_map = {1: 'POSITIVE', 0: 'NEGATIVE', 2: 'NEUTRAL'}
        sentiment_label = sentiment_map.get(prediction, 'UNKNOWN')
        
        confidence = round(float(max(probabilities)), 4)

        return SentimentResponse(sentiment=sentiment_label, confidence=confidence)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# --- 4. ENDPOINT 2: ENGAGEMENT (NUMBERS) ---
@router.post('/engagement-tier', response_model=EngagementResponse)
async def predict_engagement(request: EngagementRequest):
    if not engagement_model:
        raise HTTPException(status_code=500, detail="Engagement model not loaded.")

    try:
        features_df = pd.DataFrame(
            [[
                request.likes,
                request.views,
                request.subscribers,
                request.comments
            ]],
            columns=['likes', 'views', 'subscribers', 'comments']
        )
        
        prediction = engagement_model.predict(features_df)[0]
        probabilities = engagement_model.predict_proba(features_df)[0]
        
        tier_map = {0: "POOR", 1: "AVERAGE", 2: "HIGHLY ENGAGED"}
        tier_label = tier_map.get(prediction, "UNKNOWN")
        confidence = round(float(max(probabilities)), 4)

        return EngagementResponse(tier=tier_label, confidence=confidence)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))