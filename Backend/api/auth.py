from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException, Request, status

from core import schemas
from core.config import settings
from core.rate_limit import limiter
from core.security import get_current_admin

router = APIRouter()


@router.post("/api/login", response_model=schemas.Token)
@limiter.limit("5/minute")
def login(login_data: schemas.LoginRequest, request: Request):
    # bcrypt only accepts up to 72 input bytes. Treat longer UTF-8 passwords as
    # invalid rather than allowing bcrypt to raise a server error.
    password_bytes = login_data.password.encode("utf-8")
    is_valid = False
    if len(password_bytes) <= 72:
        try:
            is_valid = bcrypt.checkpw(
                password_bytes,
                settings.ADMIN_PASSWORD_HASH.encode("utf-8"),
            )
        except ValueError:
            is_valid = False
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect password")

    # Generate JWT
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = jwt.encode(
        {"sub": "admin", "exp": expire},
        settings.JWT_SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    return {"access_token": token, "token_type": "bearer"}


@router.get("/api/verify-token")
def verify_admin_token(_: bool = Depends(get_current_admin)):
    return {"valid": True}
