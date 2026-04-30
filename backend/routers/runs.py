from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session

from config import get_settings
from database import get_db
from models import Eval, EvalRun, RunResult
from schemas import EvalRunCreate, EvalRunRead, RunResultRead
from services.eval_runner import run_eval

router = APIRouter(tags=["runs"])


def _run_result_to_schema(rr: RunResult) -> RunResultRead:
    return RunResultRead(
        id=rr.id,
        run_id=rr.run_id,
        test_case_id=rr.test_case_id,
        actual_output=rr.actual_output,
        passed=rr.passed,
        score=rr.score,
        diff_text=rr.diff_text,
        created_at=rr.created_at,
        input_text=rr.test_case.input_text,
        expected_output=rr.test_case.expected_output,
    )


@router.post(
    "/api/evals/{eval_id}/runs",
    response_model=EvalRunRead,
    status_code=status.HTTP_201_CREATED,
)
def trigger_run(
    eval_id: int,
    payload: EvalRunCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    if not db.query(Eval).filter(Eval.id == eval_id).first():
        raise HTTPException(status_code=404, detail="Eval not found")

    run = EvalRun(
        eval_id=eval_id,
        model=payload.model,
        triggered_by=payload.triggered_by,
        status="pending",
    )
    db.add(run)
    db.commit()
    db.refresh(run)

    settings = get_settings()
    background_tasks.add_task(run_eval, run.id, settings)
    return run


@router.get("/api/evals/{eval_id}/runs", response_model=list[EvalRunRead])
def list_runs(eval_id: int, db: Session = Depends(get_db)):
    if not db.query(Eval).filter(Eval.id == eval_id).first():
        raise HTTPException(status_code=404, detail="Eval not found")
    return db.query(EvalRun).filter(EvalRun.eval_id == eval_id).order_by(EvalRun.created_at.desc()).all()


@router.get("/api/runs/{run_id}", response_model=EvalRunRead)
def get_run(run_id: int, db: Session = Depends(get_db)):
    run = db.query(EvalRun).filter(EvalRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    return run


@router.get("/api/evals/{eval_id}/runs/{run_id}/results", response_model=list[RunResultRead])
def get_run_results(eval_id: int, run_id: int, db: Session = Depends(get_db)):
    run = db.query(EvalRun).filter(EvalRun.id == run_id, EvalRun.eval_id == eval_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")

    results = (
        db.query(RunResult)
        .filter(RunResult.run_id == run_id)
        .all()
    )
    return [_run_result_to_schema(rr) for rr in results]
