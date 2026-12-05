"""Strict public API models. Client cannot supply policies, model IDs or system prompts."""
from enum import Enum
from typing import Literal
from pathlib import PurePosixPath
import re

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class StrictModel(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)


class SourceCitation(StrictModel):
    id: str
    title: str
    version: str


class AskRequest(StrictModel):
    question: str = Field(min_length=3, max_length=1200)
    # Two explicit controls for synthetic external calls. No default network egress.
    allow_external: bool = False
    synthetic_data_confirmed: bool = False


class AskResponse(StrictModel):
    answer: str
    mode: str
    citations: list[SourceCitation]
    policy_version: str
    warnings: list[str] = Field(default_factory=list)
    trace_id: str


class ReviewFile(StrictModel):
    path: str = Field(min_length=3, max_length=240)
    content: str = Field(min_length=1, max_length=40000)

    @field_validator('path')
    @classmethod
    def validate_path(cls, value: str) -> str:
        if '\\' in value or ':' in value or value.startswith('/') or '\x00' in value:
            raise ValueError('Only safe relative POSIX paths are supported')
        parts = PurePosixPath(value).parts
        if not parts or any(part in {'.', '..'} or part.startswith('.') for part in parts):
            raise ValueError('Hidden files and directory traversal are not accepted')
        if not re.fullmatch(r'[a-zA-Z0-9_./+@-]+', value):
            raise ValueError('Unsafe path characters')
        if PurePosixPath(value).suffix.lower() not in {'.py', '.js', '.ts', '.tsx', '.jsx', '.java', '.go', '.json', '.yml', '.yaml'}:
            raise ValueError('Unsupported source file type')
        return value


class ReviewRequest(StrictModel):
    files: list[ReviewFile] = Field(min_length=1, max_length=8)
    focus: str = Field(default='full', pattern='^(full|security|quality)$')
    response_language: Literal["es", "en"] = "es"
    allow_external: bool = False
    synthetic_data_confirmed: bool = False

    @model_validator(mode='after')
    def validate_scope(self):
        paths = [file.path for file in self.files]
        if len(paths) != len(set(paths)):
            raise ValueError('Duplicate file paths are not allowed')
        if sum(len(file.content.encode('utf-8')) for file in self.files) > 100_000:
            raise ValueError('Total source code size exceeds 100 kB')
        return self


class Severity(str, Enum):
    critical = 'critical'
    high = 'high'
    medium = 'medium'
    low = 'low'


class Finding(StrictModel):
    id: str
    file: str
    line: int = Field(ge=1)
    category: str
    rule: str
    severity: Severity
    evidence: str = Field(max_length=240)
    description: str
    mitigation: str
    origin: str = 'static_rule'
    confidence: str = 'rule_match'
    status: str = 'human_review_required'


class ScanResponse(StrictModel):
    findings: list[Finding]
    scanned_files: int
    executed_code: bool = False
    mode: str = 'static_only'
    policy_version: str
    trace_id: str
    warnings: list[str] = Field(default_factory=list)


class AuditorClaim(StrictModel):
    file: str = Field(max_length=240)
    line: int = Field(ge=1)
    severity: Severity
    claim: str = Field(min_length=4, max_length=300)
    evidence: str = Field(min_length=1, max_length=200)
    recommendation: str = Field(min_length=4, max_length=300)
    evidence_matches_source: bool = False


class AgentReport(StrictModel):
    role: str
    status: str
    observations: list[str] = Field(default_factory=list, max_length=5)
    claims: list[AuditorClaim] = Field(default_factory=list, max_length=3)
    error_code: str | None = None
    model: str | None = None
    context_id: str | None = None  # Ephemeral per-invocation ID; NOT persistent conversation memory.


class CouncilResponse(ScanResponse):
    mode: str = 'council'
    agent_reports: list[AgentReport] = Field(default_factory=list)
    arbiter_summary: str | None = None
    decision: str = 'human_review_required'
