from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth import generate_api_key, hash_key
from config import get_settings
from database import get_db
from models import ApiKey, Project
from schemas import (
    ApiKeyCreate, ApiKeyCreated,
    ProjectCreate, ProjectRead,
)

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    project = Project(name=payload.name)
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.get("", response_model=list[ProjectRead])
def list_projects(db: Session = Depends(get_db)):
    return db.query(Project).all()


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.post(
    "/{project_id}/api-keys",
    response_model=ApiKeyCreated,
    status_code=status.HTTP_201_CREATED,
)
def create_api_key(
    project_id: int,
    payload: ApiKeyCreate,
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    settings = get_settings()
    raw_key = generate_api_key()
    key_hash = hash_key(raw_key, settings.SECRET_SALT)

    api_key = ApiKey(project_id=project_id, key_hash=key_hash, label=payload.label)
    db.add(api_key)
    db.commit()
    db.refresh(api_key)

    return ApiKeyCreated(
        id=api_key.id,
        label=api_key.label,
        created_at=api_key.created_at,
        raw_key=raw_key,
    )
