from fastapi import FastAPI
from app.routers.predict_router import router as predict_router

app = FastAPI(title="InfluxAI Python Backend", version="0.1.0")

# Include predict router
app.include_router(predict_router)

@app.get("/health")
async def health_check():
    return {"status": "ok"}
