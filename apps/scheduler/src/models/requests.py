from typing import Literal, Optional
from datetime import datetime
from pydantic import BaseModel, Field

from config import MIN_MINUTES_BETWEEN_EVENTS
from models.validator import ValidatorData


class Break(BaseModel):
    event_type: Literal["judging", "match"]
    after: int
    duration_seconds: int


class SchedulerRequest(BaseModel):
    division_id: str

    matches_start: datetime
    practice_rounds: int
    ranking_rounds: int
    match_length_seconds: int
    practice_match_cycle_time_seconds: int
    ranking_match_cycle_time_seconds: int

    stagger_matches: bool = True

    judging_start: datetime
    judging_session_length_seconds: int
    judging_cycle_time_seconds: int

    min_time_between_events_seconds: int = Field(
        default=MIN_MINUTES_BETWEEN_EVENTS * 60, ge=0
    )

    breaks: list[Break]
    timezone: str = "UTC"


class CreateScheduleResponse(BaseModel):
    ok: bool = True
    error: Optional[str] = None


class ValidateScheduleResponse(BaseModel):
    is_valid: bool
    data: Optional[list[ValidatorData]] = None
    error: Optional[str] = None
