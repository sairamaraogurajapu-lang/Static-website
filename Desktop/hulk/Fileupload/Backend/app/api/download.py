import io
import pandas as pd
from fastapi import APIRouter, Query, HTTPException, Depends
from fastapi.responses import StreamingResponse
from app.services.processing import load_file, clean_data
from app.utils.auth_dep import get_current_user

router = APIRouter()


@router.get("/download")
def download_file(file_path: str = Query(...), user: str = Depends(get_current_user)):
    try:
        df: pd.DataFrame = load_file(file_path)
        result = clean_data(df)
        df = result["df"]

        stream = io.StringIO()
        df.to_csv(stream, index=False)
        stream.seek(0)

        filename = file_path.replace("\\", "/").split("/")[-1]
        download_name = f"processed_{filename.rsplit('.', 1)[0]}.csv"

        return StreamingResponse(
            iter([stream.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={download_name}"}
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Download failed: {str(e)}")
