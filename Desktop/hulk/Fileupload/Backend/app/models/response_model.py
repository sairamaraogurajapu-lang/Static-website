from pydantic import BaseModel
from typing import Dict, List

class SummaryResponse(BaseModel):
    columns: List[str]
    total_rows: int
    missing_values: Dict[str, int]
    mean_values: Dict[str, float]