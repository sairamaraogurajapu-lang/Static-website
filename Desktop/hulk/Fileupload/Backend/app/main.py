import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import upload, summary, download, auth

app = FastAPI(title="File Upload & Data Processing API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(summary.router, prefix="/api")
app.include_router(download.router, prefix="/api")


@app.get("/")
def root():
    return {"message": "API is running 🚀"}
