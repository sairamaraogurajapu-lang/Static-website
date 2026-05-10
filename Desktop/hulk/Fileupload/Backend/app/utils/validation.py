import pandas as pd
from app.core.constants import ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB
from fastapi import HTTPException


def validate_file(filename: str, file_size: int = 0):
    if not filename or filename.strip() == "":
        raise HTTPException(status_code=400, detail="Filename is empty or invalid.")

    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '.{ext}'. Only CSV and Excel (.xlsx, .xls) files are allowed."
        )

    if file_size == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty (0 bytes).")

    max_bytes = MAX_FILE_SIZE_MB * 1024 * 1024
    if file_size > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds the {MAX_FILE_SIZE_MB}MB limit."
        )
