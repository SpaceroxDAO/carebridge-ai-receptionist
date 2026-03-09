"""Pydantic models for database records, API responses, and Vapi payloads."""

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field


# --- Call Logs ---

class CallLogCreate(BaseModel):
    vapi_call_id: Optional[str] = None
    caller_phone: str = ""
    caller_name: str = ""
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    duration_seconds: int = 0
    summary: str = ""
    transcript: Any = []
    outcome: str = "inquiry"


class CallLogRead(BaseModel):
    id: int
    vapi_call_id: Optional[str] = None
    caller_phone: str = ""
    caller_name: str = ""
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    duration_seconds: int = 0
    summary: str = ""
    transcript: Any = []
    outcome: str = "inquiry"
    created_at: Optional[datetime] = None


# --- Appointments ---

class AppointmentCreate(BaseModel):
    google_event_id: Optional[str] = None
    caller_phone: str = ""
    caller_name: str = ""
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    status: str = "booked"
    call_log_id: Optional[int] = None


class AppointmentRead(BaseModel):
    id: int
    google_event_id: Optional[str] = None
    caller_phone: str = ""
    caller_name: str = ""
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    status: str = "booked"
    call_log_id: Optional[int] = None
    created_at: Optional[datetime] = None


# --- Messages ---

class MessageCreate(BaseModel):
    caller_phone: str = ""
    caller_name: str = ""
    message_text: str = ""
    urgency: str = "normal"
    call_log_id: Optional[int] = None


class MessageRead(BaseModel):
    id: int
    caller_phone: str = ""
    caller_name: str = ""
    message_text: str = ""
    urgency: str = "normal"
    call_log_id: Optional[int] = None
    created_at: Optional[datetime] = None


# --- API Responses ---

class StatsResponse(BaseModel):
    calls_today: int = 0
    calls_this_week: int = 0
    active_appointments: int = 0
    total_messages: int = 0


class PaginatedResponse(BaseModel):
    data: list[Any] = []
    total: int = 0
    page: int = 1
    per_page: int = 20


# --- Vapi Webhook ---

class VapiMessage(BaseModel):
    type: str = ""

    model_config = {"extra": "allow"}


class VapiWebhookRequest(BaseModel):
    message: Optional[VapiMessage] = None

    model_config = {"extra": "allow"}
