import os
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline

def train_models():
    print("Loading Excel dataset (this might take a few seconds)...")
    # Load your specific Excel file
    df = pd.read_excel('Social Media Engagement Dataset.xlsx')

    # --- 1. TRAIN SENTIMENT MODEL ---
    print("Training Sentiment Model...")
    # Drop rows missing text or labels
    df_sent = df.dropna(subset=['text_content', 'sentiment_label'])
    
    # Map labels to numbers (Positive=1, Negative=0, Neutral=2)
    label_map = {'Positive': 1, 'Negative': 0, 'Neutral': 2}
    texts = df_sent['text_content']
    labels = df_sent['sentiment_label'].map(label_map)

    # Train and save
    sentiment_pipeline = make_pipeline(TfidfVectorizer(), RandomForestClassifier(n_estimators=50, random_state=42))
    sentiment_pipeline.fit(texts, labels)
    
    sent_path = os.path.join(os.path.dirname(__file__), 'sentiment_model.joblib')
    joblib.dump(sentiment_pipeline, sent_path)
    print(f"✅ Sentiment model saved to {sent_path}")


    # --- 2. TRAIN ENGAGEMENT MODEL ---
    print("\nTraining Engagement Model...")
    # Drop rows missing engagement stats
    df_eng = df.dropna(subset=['likes_count', 'shares_count', 'comments_count', 'impressions', 'engagement_rate'])
    
    # Your new features based on the Excel columns
    X = df_eng[['likes_count', 'shares_count', 'comments_count', 'impressions']]
    
    # Group the raw engagement rate into your 3 tiers:
    # < 0.05 = POOR (0), 0.05 to 0.15 = AVERAGE (1), > 0.15 = HIGHLY ENGAGED (2)
    def categorize_tier(rate):
        if rate < 0.05: return 0
        elif rate < 0.15: return 1
        else: return 2
        
    y = df_eng['engagement_rate'].apply(categorize_tier)

    # Train and save
    engagement_model = RandomForestClassifier(n_estimators=50, random_state=42)
    engagement_model.fit(X, y)

    eng_path = os.path.join(os.path.dirname(__file__), 'engagement_model.joblib')
    joblib.dump(engagement_model, eng_path)
    print(f"✅ Engagement model saved to {eng_path}")

if __name__ == '__main__':
    train_models()