import math
import pandas as pd
from app.services.processing import load_file, clean_data


def safe_val(val):
    try:
        f = float(val)
        if math.isnan(f) or math.isinf(f):
            return None
        return round(f, 4)
    except Exception:
        return None


def generate_summary(file_path: str) -> dict:
    df: pd.DataFrame = load_file(file_path)

    result = clean_data(df)
    df = result["df"]
    duplicates_removed = result["duplicates_removed"]
    null_fill_report = result["null_fill_report"]

    numeric_df: pd.DataFrame = df.select_dtypes(include="number")
    non_numeric_cols = df.select_dtypes(exclude="number").columns.tolist()

    numeric_summary = {}
    for col in numeric_df.columns:
        series: pd.Series = numeric_df[col].dropna()
        numeric_summary[col] = {
            "mean":       safe_val(series.mean()),
            "median":     safe_val(series.median()),
            "min":        safe_val(series.min()),
            "max":        safe_val(series.max()),
            "std":        safe_val(series.std()),
            "null_count": int(numeric_df[col].isnull().sum())
        }

    # Build preview — replace NaN with empty string, never show 0 for missing
    preview_df = df.head(5).copy()
    for col in preview_df.columns:
        if pd.api.types.is_numeric_dtype(preview_df[col]):
            preview_df[col] = preview_df[col].apply(
                lambda x: str(round(x, 4)) if pd.notna(x) else ""
            )
        else:
            preview_df[col] = preview_df[col].fillna("").astype(str)

    return {
        "columns": list(df.columns),
        "total_rows": len(df),
        "total_columns": len(df.columns),
        "duplicates_removed": duplicates_removed,
        "numeric_columns": list(numeric_df.columns),
        "non_numeric_columns": non_numeric_cols,
        "missing_values": {col: int(v) for col, v in df.isnull().sum().items()},
        "null_fill_report": null_fill_report,
        "numeric_summary": numeric_summary,
        "preview": preview_df.to_dict(orient="records")
    }
