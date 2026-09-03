import os
import sys
import glob

# Ensure user site-packages directory is in sys.path
user_site = os.path.expanduser(r'~\AppData\Roaming\Python\Python314\site-packages')
if os.path.exists(user_site) and user_site not in sys.path:
    sys.path.insert(0, user_site)

import pandas as pd
from transformers import pipeline
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report


def evaluate_distilbert(dataset_path=None):
    """
    Evaluates the DistilBERT sentiment pipeline on a sentiment dataset.
    Pipeline: distilbert/distilbert-base-uncased-finetuned-sst-2-english
    """
    print("Loading DistilBERT sentiment analysis model...")
    pipe = pipeline(
        "sentiment-analysis",
        model="distilbert/distilbert-base-uncased-finetuned-sst-2-english"
    )

    datasets_dir = os.path.join(os.path.dirname(__file__), "datasets")
    if dataset_path is None:
        csv_files = glob.glob(os.path.join(datasets_dir, "*.csv"))
        if not csv_files:
            raise FileNotFoundError(f"No CSV datasets found in {datasets_dir}")
        dataset_path = csv_files[0]

    print(f"Loading dataset from: {dataset_path}")
    df = pd.read_csv(dataset_path)

    # Normalize column names
    df.columns = [c.strip().lower() for c in df.columns]

    text_col = next((c for c in ['comment', 'text', 'text_content', 'comment_text'] if c in df.columns), None)
    label_col = next((c for c in ['label', 'sentiment', 'sentiment_label'] if c in df.columns), None)

    if not text_col or not label_col:
        raise ValueError(f"Dataset must contain text column (comment/text) and label column. Found: {df.columns.tolist()}")

    df = df.dropna(subset=[text_col, label_col])
    texts = df[text_col].astype(str).tolist()
    true_labels = [str(lbl).strip().upper() for lbl in df[label_col].tolist()]

    print(f"Running inference on {len(texts)} comments using DistilBERT...")
    predictions = pipe(texts, truncation=True)
    pred_labels = [p['label'].upper() for p in predictions]

    acc = accuracy_score(true_labels, pred_labels)
    precision, recall, f1, _ = precision_recall_fscore_support(true_labels, pred_labels, average='weighted', zero_division=0)

    print("\n==========================================")
    print("      DISTILBERT EVALUATION RESULTS       ")
    print("==========================================")
    print(f"Total Samples Evaluated: {len(texts)}")
    print(f"Accuracy:  {acc * 100:.2f}%")
    print(f"Precision: {precision * 100:.2f}%")
    print(f"Recall:    {recall * 100:.2f}%")
    print(f"F1-Score:  {f1 * 100:.2f}%")
    print("------------------------------------------")
    print("Detailed Classification Report:\n")
    print(classification_report(true_labels, pred_labels, zero_division=0))
    print("==========================================\n")

    return {
        "accuracy": round(acc, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1_score": round(f1, 4)
    }


if __name__ == '__main__':
    evaluate_distilbert()
