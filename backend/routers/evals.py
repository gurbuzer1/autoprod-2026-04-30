from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from config import get_settings
from database import get_db
from models import Eval, Project, TestCase
from schemas import (
    EvalCreate, EvalRead,
    GenerateCasesRequest,
    TestCaseCreate, TestCaseRead,
)
from services.llm_service import generate_test_cases

router = APIRouter(tags=["evals"])


@router.post(
    "/api/projects/{project_id}/evals",
    response_model=EvalRead,
    status_code=status.HTTP_201_CREATED,
)
def create_eval(
    project_id: int,
    payload: EvalCreate,
    db: Session = Depends(get_db),
):
    if not db.query(Project).filter(Project.id == project_id).first():
        raise HTTPException(status_code=404, detail="Project not found")
    ev = Eval(
        project_id=project_id,
        name=payload.name,
        system_prompt=payload.system_prompt,
        description=payload.description,
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return ev


@router.get("/api/projects/{project_id}/evals", response_model=list[EvalRead])
def list_evals(project_id: int, db: Session = Depends(get_db)):
    if not db.query(Project).filter(Project.id == project_id).first():
        raise HTTPException(status_code=404, detail="Project not found")
    return db.query(Eval).filter(Eval.project_id == project_id).all()


@router.get("/api/evals/{eval_id}", response_model=EvalRead)
def get_eval(eval_id: int, db: Session = Depends(get_db)):
    ev = db.query(Eval).filter(Eval.id == eval_id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Eval not found")
    return ev


@router.post(
    "/api/evals/{eval_id}/test-cases",
    response_model=TestCaseRead,
    status_code=status.HTTP_201_CREATED,
)
def add_test_case(
    eval_id: int,
    payload: TestCaseCreate,
    db: Session = Depends(get_db),
):
    if not db.query(Eval).filter(Eval.id == eval_id).first():
        raise HTTPException(status_code=404, detail="Eval not found")
    tc = TestCase(
        eval_id=eval_id,
        input_text=payload.input_text,
        expected_output=payload.expected_output,
        assertion_type=payload.assertion_type,
    )
    db.add(tc)
    db.commit()
    db.refresh(tc)
    return tc


@router.get("/api/evals/{eval_id}/test-cases", response_model=list[TestCaseRead])
def list_test_cases(eval_id: int, db: Session = Depends(get_db)):
    if not db.query(Eval).filter(Eval.id == eval_id).first():
        raise HTTPException(status_code=404, detail="Eval not found")
    return db.query(TestCase).filter(TestCase.eval_id == eval_id).all()


@router.post(
    "/api/evals/{eval_id}/cases/generate",
    response_model=list[TestCaseRead],
    status_code=status.HTTP_201_CREATED,
)
def generate_cases(
    eval_id: int,
    payload: GenerateCasesRequest,
    db: Session = Depends(get_db),
):
    ev = db.query(Eval).filter(Eval.id == eval_id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Eval not found")

    settings = get_settings()
    cases = generate_test_cases(
        system_prompt=ev.system_prompt,
        examples=payload.examples,
        count=payload.count,
        openai_api_key=settings.OPENAI_API_KEY,
    )

    created: list[TestCase] = []
    for case in cases:
        tc = TestCase(
            eval_id=eval_id,
            input_text=case.get("input_text", ""),
            expected_output=case.get("expected_output", ""),
            assertion_type=case.get("assertion_type", "contains"),
        )
        db.add(tc)
        created.append(tc)

    db.commit()
    for tc in created:
        db.refresh(tc)
    return created
