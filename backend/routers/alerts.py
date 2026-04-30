from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import AlertSubscription, Project
from schemas import AlertSubscriptionCreate, AlertSubscriptionRead

router = APIRouter(tags=["alerts"])


@router.post(
    "/api/projects/{project_id}/alert-subscriptions",
    response_model=AlertSubscriptionRead,
    status_code=status.HTTP_201_CREATED,
)
def create_subscription(
    project_id: int,
    payload: AlertSubscriptionCreate,
    db: Session = Depends(get_db),
):
    if not db.query(Project).filter(Project.id == project_id).first():
        raise HTTPException(status_code=404, detail="Project not found")
    sub = AlertSubscription(
        project_id=project_id,
        email=payload.email,
        threshold=payload.threshold,
    )
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return sub


@router.get(
    "/api/projects/{project_id}/alert-subscriptions",
    response_model=list[AlertSubscriptionRead],
)
def list_subscriptions(project_id: int, db: Session = Depends(get_db)):
    if not db.query(Project).filter(Project.id == project_id).first():
        raise HTTPException(status_code=404, detail="Project not found")
    return (
        db.query(AlertSubscription)
        .filter(AlertSubscription.project_id == project_id)
        .all()
    )


@router.delete(
    "/api/alert-subscriptions/{sub_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_subscription(sub_id: int, db: Session = Depends(get_db)):
    sub = db.query(AlertSubscription).filter(AlertSubscription.id == sub_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    db.delete(sub)
    db.commit()
