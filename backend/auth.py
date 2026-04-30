import hashlib
import secrets

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from config import get_settings


def generate_api_key() -> str:
    return secrets.token_urlsafe(32)


def hash_key(raw: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}{raw}".encode()).hexdigest()


def verify_api_key(raw_key: str, db_hash: str, salt: str) -> bool:
    return hash_key(raw_key, salt) == db_hash


def get_current_project(
    x_api_key: str = Header(...),
    db: Session = Depends(get_db),
):
    from models import ApiKey, Project

    settings = get_settings()
    key_hash = hash_key(x_api_key, settings.SECRET_SALT)
    api_key = db.query(ApiKey).filter(ApiKey.key_hash == key_hash).first()
    if api_key is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing API key",
        )
    project = db.query(Project).filter(Project.id == api_key.project_id).first()
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    return project
