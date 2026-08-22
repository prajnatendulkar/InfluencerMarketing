import os
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestRegressor


def train_engagement_regressor(dataset_path=None):
    """Train a RandomForestRegressor to predict engagement_rate.

    The engagement_rate is defined as:
        (likes + comments) / views * 100
    The model is trained on the following features:
        - subscriber_count
        - views
        - likes
        - comments
    """
    if dataset_path is None:
        # Default CSV dataset located relative to this script
        dataset_path = os.path.join(os.path.dirname(__file__), '..', '40000_yt_videos.csv')

    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    # Load CSV dataset
    df = pd.read_csv(dataset_path)

    # Required columns (case‑insensitive handling)
    required = {'subscriber_count', 'views', 'likes', 'comments'}
    df_cols = set(df.columns.str.lower())
    missing = {col for col in required if col not in df_cols}
    if missing:
        raise ValueError(f"Missing required columns in dataset: {missing}")

    # Normalize column names to lower‑case
    df = df.rename(columns=lambda c: c.strip().lower())

    # Remove rows with non‑positive views to avoid division by zero
    df = df[df['views'] > 0]

    # Compute engagement_rate
    df['engagement_rate'] = (df['likes'] + df['comments']) / df['views'] * 100

    # Drop rows with any missing values in the features or target
    df = df.dropna(subset=['subscriber_count', 'views', 'likes', 'comments', 'engagement_rate'])

    X = df[['subscriber_count', 'views', 'likes', 'comments']]
    y = df['engagement_rate']

    # Train model with reproducible randomness
    model = RandomForestRegressor(random_state=42)
    model.fit(X, y)

    # Verify feature names order
    assert list(model.feature_names_in_) == ['subscriber_count', 'views', 'likes', 'comments'], \
        "Feature names do not match required order"

    # Save the trained model
    model_path = os.path.join(os.path.dirname(__file__), 'engagement_regressor.joblib')
    joblib.dump(model, model_path)

    # Print required information
    print(f"Number of training rows: {len(X)}")
    print(f"Model class: {model.__class__.__name__}")
    print(f"feature_names_in_: {model.feature_names_in_}")
    print(f"Saved model path: {model_path}")
    # Sample prediction (using first row)
    sample_pred = model.predict(X.iloc[[0]])[0]
    print(f"Sample prediction for first row: {sample_pred:.4f}")

    return model_path


if __name__ == '__main__':
    train_engagement_regressor()
