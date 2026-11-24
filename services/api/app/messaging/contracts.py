"""Transport-neutral event contract; NO source code, credentials, or prompts on broker."""
from enum import Enum
from uuid import UUID
from datetime import datetime, timezone
from pydantic import BaseModel, ConfigDict, Field

class JobType(str,Enum):
    ingest_demo_document = 'ingest_demo_document'
    audit_demo_repository = 'audit_demo_repository'

class JobEnvelope(BaseModel):
    model_config = ConfigDict(extra='forbid')
    schema_version: str = Field(default='1',pattern='^1$')
    job_id: UUID
    correlation_id: UUID
    kind: JobType
    # Reference only. Worker must reauthorize and resolve internally.
    resource_ref: str = Field(pattern=r'^demo:[a-z0-9_-]{1,60}$',max_length=65)
    created_at: datetime = Field(default_factory=lambda:datetime.now(timezone.utc))
    attempt: int = Field(default=0,ge=0,le=3)
