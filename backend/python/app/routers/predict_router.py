import os
import sys

#user_site = os.path.expanduser(r'~\AppData\Roaming\Python\Python314\site-packages')
#if os.path.exists(user_site) and user_site not in sys.path:
#    sys.path.insert(0, user_site)

import joblib
import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from transformers import pipeline

router = APIRouter()

# --- 1. LOAD MODELS ON STARTUP ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))

sentiment_model = None
engagement_model = None
distilbert_pipe = None
regressor_model = None

try:
    sentiment_model = joblib.load(os.path.join(BASE_DIR, 'sentiment_model.joblib'))
    print("[OK] Loaded sentiment_model.joblib")
except Exception as e:
    print(f"Warning: sentiment_model.joblib not loaded. Error: {e}")

try:
    engagement_model = joblib.load(os.path.join(BASE_DIR, 'engagement_model.joblib'))
    print("[OK] Loaded engagement_model.joblib")
except Exception as e:
    print(f"Warning: engagement_model.joblib not loaded. Error: {e}")

try:
    distilbert_pipe = pipeline('sentiment-analysis', model="distilbert-base-uncased-finetuned-sst-2-english")
    print("[OK] Loaded DistilBERT sentiment pipeline from HuggingFace Hub")
except Exception as e:
    print(f"Warning: DistilBERT pipeline not loaded. Error: {e}")

try:
    regressor_path = os.path.join(BASE_DIR, 'engagement_regressor.joblib')
    regressor_model = joblib.load(regressor_path)
    print(f"[OK] Loaded engagement regressor model from {regressor_path}")
except Exception as e:
    print(f"Warning: engagement_regressor.joblib not loaded. Error: {e}")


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
    niche: str | None = None
    region: str | None = None
    category: str | None = None
    location: str | None = None

class EngagementResponse(BaseModel):
    tier: str
    confidence: float

class EngagementRateRequest(BaseModel):
    likes: float = 0
    views: float = 0
    subscribers: float = 0
    comments: float = 0
    niche: str | None = None
    region: str | None = None
    category: str | None = None
    location: str | None = None

class EngagementRateResponse(BaseModel):
    engagement_rate: float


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



@router.post('/sentiment-bert', response_model=SentimentResponse)
async def predict_sentiment_bert(request: SentimentRequest):
    if not distilbert_pipe:
        raise HTTPException(status_code=500, detail="DistilBERT model not loaded.")
    try:
        result = distilbert_pipe(request.text, truncation=True, max_length=128)[0]
        label = str(result['label']).upper()
        return SentimentResponse(sentiment=label, confidence=round(float(result['score']), 4))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


class AuthenticityRequest(BaseModel):
    comments: list[str]


class AuthenticityResponse(BaseModel):
    authenticity_score: float
    positive_percentage: float
    neutral_percentage: float
    negative_percentage: float
    sentiment: str
    confidence: float


@router.post('/authenticity', response_model=AuthenticityResponse)
async def predict_authenticity(request: AuthenticityRequest):
    if not distilbert_pipe:
        raise HTTPException(
            status_code=500,
            detail="DistilBERT model not loaded."
        )

    valid_comments = [c.strip() for c in request.comments if isinstance(c, str) and c.strip()]
    if not valid_comments:
        raise HTTPException(
            status_code=400,
            detail="At least one valid non-empty comment is required."
        )

    try:
        results = distilbert_pipe(
            valid_comments,
            truncation=True,
            max_length=128
        )

        total = len(results)

        positive_count = sum(
            1 for result in results
            if str(result["label"]).upper() == "POSITIVE"
        )
        neutral_count = sum(
            1 for result in results
            if str(result["label"]).upper() == "NEUTRAL"
        )
        negative_count = sum(
            1 for result in results
            if str(result["label"]).upper() == "NEGATIVE"
        )

        positive_percentage = (positive_count / total) * 100
        neutral_percentage = (neutral_count / total) * 100
        negative_percentage = (negative_count / total) * 100

        sentiment_counts = {
            "POSITIVE": positive_count,
            "NEUTRAL": neutral_count,
            "NEGATIVE": negative_count,
        }

        sentiment = max(sentiment_counts, key=sentiment_counts.get)
        confidence = sentiment_counts[sentiment] / total

        # Sentiment-based authenticity score: Positive sentiment % from DistilBERT
        authenticity_score = positive_percentage

        return AuthenticityResponse(
            authenticity_score=round(authenticity_score, 2),
            positive_percentage=round(positive_percentage, 2),
            neutral_percentage=round(neutral_percentage, 2),
            negative_percentage=round(negative_percentage, 2),
            sentiment=sentiment,
            confidence=round(confidence, 4)
        )

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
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

# --- 5. ENDPOINT 3: ENGAGEMENT RATE REGRESSION ---
@router.post('/engagement-rate', response_model=EngagementRateResponse)
async def predict_engagement_rate(request: EngagementRateRequest):
    # Calculate fallback rate from features
    fallback_rate = 4.2
    if request.views > 0 and request.likes > 0:
        fallback_rate = round(float(min(14.0, max(0.8, (request.likes / request.views) * 100))), 2)

    if not regressor_model:
        return EngagementRateResponse(engagement_rate=fallback_rate)

    try:
        features_df = pd.DataFrame([{
            "subscriber_count": request.subscribers,
            "views": request.views,
            "likes": request.likes,
            "comments": request.comments
        }])
        prediction = regressor_model.predict(features_df)[0]
        engagement_rate = round(float(prediction), 2)
        if engagement_rate <= 0 or engagement_rate > 50:
            engagement_rate = fallback_rate
        return EngagementRateResponse(engagement_rate=engagement_rate)
    except Exception as e:
        return EngagementRateResponse(engagement_rate=fallback_rate)