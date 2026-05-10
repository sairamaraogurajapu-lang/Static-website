import math
import pandas as pd
from fastapi import HTTPException


def load_file(file_path: str) -> pd.DataFrame:
    try:
        if file_path.endswith(".csv"):
            df = pd.read_csv(file_path)
        elif file_path.endswith((".xlsx", ".xls")):
            df = pd.read_excel(file_path)
        else:
            raise HTTPException(status_code=400, detail="Unsupported format. Upload a CSV or Excel file.")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read file: {str(e)}")

    if df.empty:
        raise HTTPException(status_code=400, detail="File is empty or has no data rows.")

    return df


def get_numeric_stats(series: pd.Series):
    """Force convert to numeric, compute mean/median/mode safely."""
    # Force convert to numeric — non-numeric become NaN
    s = pd.to_numeric(series, errors="coerce")
    clean = s.dropna()

    if clean.empty:
        return None, None, None, "none"

    mean_val = clean.mean()
    median_val = clean.median()
    mode_series = clean.mode()
    mode_val = float(mode_series.iloc[0]) if not mode_series.empty else mean_val

    # Validate — reject if NaN or inf
    mean_val   = float(mean_val)   if not math.isnan(float(mean_val))   else None
    median_val = float(median_val) if not math.isnan(float(median_val)) else None
    mode_val   = float(mode_val)   if not math.isnan(float(mode_val))   else None

    # Choose method based on distribution
    method = "mean"
    if clean.nunique() <= 5:
        method = "mode"
    else:
        try:
            skew = float(clean.skew())
            if abs(skew) > 1:
                method = "median"
        except Exception:
            pass

    return mean_val, median_val, mode_val, method


def clean_data(df: pd.DataFrame) -> dict:
    original_len = len(df)

    # Step 1: Remove duplicates
    df = df.drop_duplicates().reset_index(drop=True)
    duplicates_removed = original_len - len(df)

    null_fill_report = {}

    for col in df.columns:
        null_count = int(df[col].isnull().sum())
        if null_count == 0:
            continue

        # Try to treat column as numeric
        numeric_series = pd.to_numeric(df[col], errors="coerce")
        is_numeric = numeric_series.notna().sum() > 0 and pd.api.types.is_numeric_dtype(df[col])

        if is_numeric:
            mean_val, median_val, mode_val, method = get_numeric_stats(df[col])

            # Pick fill value — never 0
            if method == "median" and median_val is not None:
                fill_value = median_val
            elif method == "mode" and mode_val is not None:
                fill_value = mode_val
            elif mean_val is not None:
                fill_value = mean_val
                method = "mean"
            elif median_val is not None:
                fill_value = median_val
                method = "median"
            elif mode_val is not None:
                fill_value = mode_val
                method = "mode"
            else:
                # Truly no valid stat — skip column
                continue

            # Fill using numeric series to avoid 0 from type issues
            df[col] = numeric_series.fillna(fill_value)

            null_fill_report[col] = {
                "nulls_filled": null_count,
                "method": method,
                "fill_value": round(fill_value, 4),
                "mean":   round(mean_val, 4)   if mean_val   is not None else None,
                "median": round(median_val, 4) if median_val is not None else None,
                "mode":   round(mode_val, 4)   if mode_val   is not None else None,
            }

        else:
            # Text column → fill with mode
            mode_series = df[col].mode()
            mode_val = str(mode_series.iloc[0]) if not mode_series.empty else None

            if mode_val is None:
                continue

            df[col] = df[col].fillna(mode_val)

            null_fill_report[col] = {
                "nulls_filled": null_count,
                "method": "mode",
                "fill_value": mode_val,
                "mean": None, "median": None, "mode": mode_val
            }

    return {
        "df": df,
        "duplicates_removed": duplicates_removed,
        "null_fill_report": null_fill_report
    }
