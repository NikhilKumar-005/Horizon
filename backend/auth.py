from __future__ import annotations
import hashlib
import secrets
from datetime import timedelta
from typing import Optional
from fastapi import Cookie, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from .config import (
    DEMO_VERIFICATION_CODE,
    SESSION_COOKIE_NAME,
    SESSION_TTL_DAYS,
    get_allowed_domains,
    is_cookie_secure,
)
from .db import AuthChallenge, SessionToken, User, get_db, utcnow


def normalize_email(email: str) -> str:
    return email.strip().lower()


def validate_university_email(email: str) -> str:
    normalized = normalize_email(email)
    if "@" not in normalized or normalized.startswith("@") or normalized.endswith("@"):
        raise HTTPException(status_code=400, detail="Please enter a valid university email address.")
    local_part, domain = normalized.rsplit("@", 1)
    if not local_part or "." not in domain:
        raise HTTPException(status_code=400, detail="Please enter a valid university email address.")
    allowed = get_allowed_domains()
    if domain not in allowed:
        allowed_str = ", ".join(allowed)
        raise HTTPException(
            status_code=403,
            detail=f"Only university email addresses on allowed domain(s) ({allowed_str}) are accepted.",
        )
    return normalized


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def create_auth_challenge(db: Session, email: str, display_name: Optional[str] = None) -> AuthChallenge:
    normalized = validate_university_email(email)
    now = utcnow()
    challenge = AuthChallenge(
        id=f"chl_{secrets.token_hex(12)}",
        university_email=normalized,
        display_name=display_name.strip() if display_name and display_name.strip() else None,
        code=DEMO_VERIFICATION_CODE,
        created_at=now,
        expires_at=now + timedelta(minutes=15),
    )
    db.add(challenge)
    db.commit()
    db.refresh(challenge)
    return challenge


def verify_auth_challenge(
    db: Session,
    email: str,
    code: str,
    display_name: Optional[str] = None,
) -> tuple[User, bool]:
    normalized = validate_university_email(email)
    now = utcnow()
    challenge = (
        db.query(AuthChallenge)
        .filter(
            AuthChallenge.university_email == normalized,
            AuthChallenge.consumed_at.is_(None),
        )
        .order_by(AuthChallenge.created_at.desc())
        .first()
    )
    if not challenge:
        raise HTTPException(status_code=400, detail="Please request a verification code first.")

    expires_at = challenge.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=now.tzinfo)
    if expires_at < now:
        raise HTTPException(status_code=400, detail="Verification code expired. Please request a new one.")

    if code.strip() != challenge.code:
        raise HTTPException(status_code=401, detail="Invalid verification code.")

    challenge.consumed_at = now
    user = db.query(User).filter(User.university_email == normalized).first()
    is_new_user = False
    if not user:
        is_new_user = True
        inferred_name = (
            (display_name.strip() if display_name and display_name.strip() else None)
            or challenge.display_name
            or normalized.split("@", 1)[0].replace(".", " ").title()
        )
        user = User(
            id=f"usr_{secrets.token_hex(8)}",
            university_email=normalized,
            display_name=inferred_name,
            university="Horizon University",
        )
        db.add(user)
    db.commit()
    db.refresh(user)
    return user, is_new_user


def create_session_cookie(db: Session, user: User, response: Response) -> str:
    raw_token = secrets.token_urlsafe(32)
    now = utcnow()
    session_row = SessionToken(
        id=f"ses_{secrets.token_hex(8)}",
        token_hash=hash_token(raw_token),
        user_id=user.id,
        created_at=now,
        expires_at=now + timedelta(days=SESSION_TTL_DAYS),
    )
    db.add(session_row)
    db.commit()
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=raw_token,
        httponly=True,
        samesite="lax",
        secure=is_cookie_secure(),
        max_age=SESSION_TTL_DAYS * 86400,
        path="/",
    )
    return raw_token


def clear_session_cookie(db: Session, raw_token: Optional[str], response: Response) -> None:
    if raw_token:
        token_hash = hash_token(raw_token)
        db.query(SessionToken).filter(SessionToken.token_hash == token_hash).delete()
        db.commit()
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")


def get_optional_user(
    session_token: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if not session_token:
        return None
    token_hash = hash_token(session_token)
    session_row = db.query(SessionToken).filter(SessionToken.token_hash == token_hash).first()
    if not session_row:
        return None
    now = utcnow()
    expires_at = session_row.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=now.tzinfo)
    if expires_at < now:
        db.delete(session_row)
        db.commit()
        return None
    return db.query(User).filter(User.id == session_row.user_id).first()


def get_current_user(user: Optional[User] = Depends(get_optional_user)) -> User:
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return user
