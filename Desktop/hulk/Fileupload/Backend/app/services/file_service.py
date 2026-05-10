import os
import pandas as pd
from fastapi import UploadFile, HTTPException
from app.core.config import UPLOAD_DIR
from app.utils.validation import validate_file


async def save_file(file: UploadFile, content: bytes) -> str:
    validate_file(file.filename, file_size=len(content))

    safe_name = os.path.basename(file.filename)
    file_path = os.path.join(UPLOAD_DIR, safe_name)

    with open(file_path, "wb") as f:
        f.write(content)

    return file_path
