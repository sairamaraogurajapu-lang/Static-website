import os
import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.services.file_service import save_file
from app.utils.auth_dep import get_current_user

router = APIRouter()


@router.post("/upload")
async def upload_file(file: UploadFile = File(...), user: str = Depends(get_current_user)):
    try:
        content = await file.read()
        file_path = await save_file(file, content)
        return {
            "filename": file.filename,
            "path": file_path,
            "size_bytes": len(content)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")
