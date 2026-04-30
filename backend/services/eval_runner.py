import logging
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from config import Settings
from database import SessionLocal
from models import AlertSubscription, Eval, EvalRun, RunResult, TestCase
from services.diff_service import compute_diff
from services.email_service import send_regression_alert
from services.llm_service import call_model
from services.scoring_service import score_result

logger = logging.getLogger(__name__)


def run_eval(run_id: int, config: Settings) -> None:
    db: Session = SessionLocal()
    try:
        _execute_run(run_id, db, config)
    except Exception as exc:
        logger.exception("Unhandled error in run_eval for run %s", run_id)
        _mark_failed(run_id, db)
    finally:
        db.close()


def _execute_run(run_id: int, db: Session, config: Settings) -> None:
    run: EvalRun | None = db.query(EvalRun).filter(EvalRun.id == run_id).first()
    if run is None:
        logger.error("EvalRun %s not found", run_id)
        return

    run.status = "running"
    run.started_at = datetime.now(timezone.utc)
    db.commit()

    ev: Eval = db.query(Eval).filter(Eval.id == run.eval_id).first()
    if ev is None:
        _mark_failed(run_id, db)
        return

    test_cases: list[TestCase] = (
        db.query(TestCase).filter(TestCase.eval_id == ev.id).all()
    )

    passed_count = 0
    for tc in test_cases:
        try:
            actual_output = call_model(
                system_prompt=ev.system_prompt,
                user_input=tc.input_text,
                model=run.model,
                openai_api_key=config.OPENAI_API_KEY,
            )
        except Exception:
            logger.exception("LLM call failed for test_case %s", tc.id)
            actual_output = ""

        passed, score = score_result(actual_output, tc.expected_output, tc.assertion_type)
        diff_text = compute_diff(tc.expected_output, actual_output)

        result = RunResult(
            run_id=run_id,
            test_case_id=tc.id,
            actual_output=actual_output,
            passed=passed,
            score=score,
            diff_text=diff_text or None,
        )
        db.add(result)
        if passed:
            passed_count += 1

    total = len(test_cases)
    pass_rate = passed_count / total if total > 0 else 1.0

    run.status = "completed"
    run.pass_rate = pass_rate
    run.completed_at = datetime.now(timezone.utc)
    db.commit()

    _check_regression(run, ev, pass_rate, db, config)


def _check_regression(
    run: EvalRun,
    ev: Eval,
    current_pass_rate: float,
    db: Session,
    config: Settings,
) -> None:
    previous: EvalRun | None = (
        db.query(EvalRun)
        .filter(
            EvalRun.eval_id == ev.id,
            EvalRun.id != run.id,
            EvalRun.status == "completed",
        )
        .order_by(EvalRun.completed_at.desc())
        .first()
    )
    if previous is None or previous.pass_rate is None:
        return

    subscriptions: list[AlertSubscription] = (
        db.query(AlertSubscription)
        .filter(AlertSubscription.project_id == ev.project_id)
        .all()
    )

    for sub in subscriptions:
        drop = previous.pass_rate - current_pass_rate
        if drop > sub.threshold:
            send_regression_alert(
                email=sub.email,
                eval_name=ev.name,
                old_rate=previous.pass_rate,
                new_rate=current_pass_rate,
                resend_api_key=config.RESEND_API_KEY,
            )


def _mark_failed(run_id: int, db: Session) -> None:
    run = db.query(EvalRun).filter(EvalRun.id == run_id).first()
    if run:
        run.status = "failed"
        run.completed_at = datetime.now(timezone.utc)
        db.commit()
