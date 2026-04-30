from datetime import datetime
from typing import Optional
from pydantic import BaseModel


# ── Project ──────────────────────────────────────────────────────────────────

class ProjectCreate(BaseModel):
    name: str


class ProjectRead(BaseModel):
    id: int
    name: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── ApiKey ────────────────────────────────────────────────────────────────────

class ApiKeyCreate(BaseModel):
    label: Optional[str] = None


class ApiKeyRead(BaseModel):
    id: int
    label: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class ApiKeyCreated(ApiKeyRead):
    raw_key: str


# ── Eval ──────────────────────────────────────────────────────────────────────

class EvalCreate(BaseModel):
    name: str
    system_prompt: str
    description: Optional[str] = None


class EvalRead(BaseModel):
    id: int
    project_id: int
    name: str
    system_prompt: str
    description: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ── TestCase ──────────────────────────────────────────────────────────────────

class TestCaseCreate(BaseModel):
    input_text: str
    expected_output: str
    assertion_type: str = "contains"


class TestCaseRead(BaseModel):
    id: int
    eval_id: int
    input_text: str
    expected_output: str
    assertion_type: str
    created_at: datetime

    model_config = {"from_attributes": True}


class GenerateCasesRequest(BaseModel):
    count: int = 10
    examples: list[dict] = []


# ── EvalRun ───────────────────────────────────────────────────────────────────

class EvalRunCreate(BaseModel):
    model: str = "gpt-4o-mini"
    triggered_by: str = "manual"


class EvalRunRead(BaseModel):
    id: int
    eval_id: int
    model: str
    status: str
    triggered_by: str
    pass_rate: Optional[float]
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


# ── RunResult ─────────────────────────────────────────────────────────────────

class RunResultRead(BaseModel):
    id: int
    run_id: int
    test_case_id: int
    actual_output: str
    passed: bool
    score: Optional[float]
    diff_text: Optional[str]
    created_at: datetime
    input_text: str
    expected_output: str

    model_config = {"from_attributes": True}


# ── AlertSubscription ─────────────────────────────────────────────────────────

class AlertSubscriptionCreate(BaseModel):
    email: str
    threshold: float = 0.05


class AlertSubscriptionRead(BaseModel):
    id: int
    project_id: int
    email: str
    threshold: float
    created_at: datetime

    model_config = {"from_attributes": True}
