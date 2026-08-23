import pandas as pd

file_path = r".\backend\python\datasets\youtube-comments-sentiment 1.csv"

total = 0
label_counts = {}
missing_comments = 0
missing_labels = 0

for chunk in pd.read_csv(file_path, chunksize=10000):
    total += len(chunk)

    missing_comments += int(chunk["CommentText"].isna().sum())
    missing_labels += int(chunk["Sentiment"].isna().sum())

    labels = (
        chunk["Sentiment"]
        .dropna()
        .astype(str)
        .str.strip()
        .str.upper()
    )

    for label, count in labels.value_counts().items():
        label_counts[label] = label_counts.get(label, 0) + int(count)

print("\n================================")
print(" SENTIMENT DATASET INSPECTION")
print("================================")
print(f"Total rows: {total}")

print("\nLabel counts:")
for label, count in sorted(label_counts.items()):
    percentage = count / total * 100
    print(f"{label}: {count} ({percentage:.2f}%)")

print(f"\nMissing comments: {missing_comments}")
print(f"Missing labels: {missing_labels}")
print("================================")