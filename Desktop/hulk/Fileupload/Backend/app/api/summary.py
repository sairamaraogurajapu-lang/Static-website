import pandas as pd
from fastapi import APIRouter, Query, HTTPException, Depends
from app.services.summary_service import generate_summary
from app.utils.auth_dep import get_current_user

router = APIRouter()


@router.get("/summary")
def get_summary(file_path: str = Query(...), user: str = Depends(get_current_user)):
    try:
        result = generate_summary(file_path)
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")
