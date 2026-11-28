
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "LabFlow API is running"}
