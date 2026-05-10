from fastapi import Header, HTTPException
from app.api.auth import verify_token


def get_current_user(authorization: str = Header(...)) -> str:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header.")
    token = authorization.split(" ")[1]
    return verify_token(token)
