import os
import sys

user_site = os.path.expanduser(r'~\AppData\Roaming\Python\Python314\site-packages')
if os.path.exists(user_site) and user_site not in sys.path:
    sys.path.insert(0, user_site)

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_all_endpoints():
    print("==========================================")
    print("      RUNNING FASTAPI ENDPOINT TESTS      ")
    print("==========================================")

    # 1. Test /sentiment (TF-IDF + RF)
    print("\n[1/4] Testing GET/POST /sentiment...")
    resp1 = client.post("/sentiment", json={"text": "Awesome product, really love it!"})
    assert resp1.status_code == 200, f"/sentiment failed: {resp1.status_code} {resp1.text}"
    data1 = resp1.json()
    print(f"[OK] /sentiment response: {data1}")
    assert "sentiment" in data1 and "confidence" in data1

    # 2. Test /sentiment-bert (DistilBERT)
    print("\n[2/4] Testing POST /sentiment-bert...")
    resp2 = client.post("/sentiment-bert", json={"text": "This video is incredibly insightful and helpful!"})
    assert resp2.status_code == 200, f"/sentiment-bert failed: {resp2.status_code} {resp2.text}"
    data2 = resp2.json()
    print(f"[OK] /sentiment-bert response: {data2}")
    assert data2["sentiment"] in ["POSITIVE", "NEGATIVE", "NEUTRAL"]

    # 3. Test /authenticity (DistilBERT Batch Comments)
    print("\n[3/4] Testing POST /authenticity...")
    comments_payload = {
        "comments": [
            "Great review, loved the detailed analysis!",
            "Super helpful content, keep it up!",
            "I disagree with this opinion",
            "Fantastic quality and great production values!",
            "Worst video ever, completely misleading"
        ]
    }
    resp3 = client.post("/authenticity", json=comments_payload)
    assert resp3.status_code == 200, f"/authenticity failed: {resp3.status_code} {resp3.text}"
    data3 = resp3.json()
    print(f"[OK] /authenticity response: {data3}")
    assert "authenticity_score" in data3
    assert "positive_percentage" in data3
    assert "negative_percentage" in data3
    assert 0 <= data3["authenticity_score"] <= 100
    assert isinstance(data3["authenticity_score"], (int, float))

    # 4. Test /engagement-rate (RandomForestRegressor - UNTOUCHED)
    print("\n[4/4] Testing POST /engagement-rate...")
    eng_payload = {
        "likes": 500,
        "views": 10000,
        "subscribers": 50000,
        "comments": 50
    }
    resp4 = client.post("/engagement-rate", json=eng_payload)
    assert resp4.status_code == 200, f"/engagement-rate failed: {resp4.status_code} {resp4.text}"
    data4 = resp4.json()
    print(f"[OK] /engagement-rate response: {data4}")
    assert "engagement_rate" in data4
    assert isinstance(data4["engagement_rate"], (int, float))

    print("\n==========================================")
    print("[OK] ALL FASTAPI ENDPOINT TESTS PASSED SUCCESSFULLY!")
    print("==========================================\n")


if __name__ == '__main__':
    test_all_endpoints()
