"""Dashboard API endpoints — JSON data for the Next.js frontend."""

import logging
from datetime import datetime, timedelta

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from zoneinfo import ZoneInfo

from app.database import supabase
from app.schemas import StatsResponse, PaginatedResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["dashboard"])

TZ = ZoneInfo("America/New_York")


# ---------- Stats ----------

@router.get("/stats", response_model=StatsResponse)
async def get_stats():
    """Overview stats: calls today, calls this week, active appointments, total messages."""
    now = datetime.now(TZ)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    week_start = (now - timedelta(days=now.weekday())).replace(
        hour=0, minute=0, second=0, microsecond=0
    ).isoformat()

    calls_today = 0
    calls_this_week = 0
    active_appointments = 0
    total_messages = 0

    try:
        r = supabase.table("call_logs").select("*", count="exact").gte("created_at", today_start).limit(0).execute()
        calls_today = r.count or 0
    except Exception as e:
        logger.warning("Stats query (calls_today) failed: %s", e)

    try:
        r = supabase.table("call_logs").select("*", count="exact").gte("created_at", week_start).limit(0).execute()
        calls_this_week = r.count or 0
    except Exception as e:
        logger.warning("Stats query (calls_this_week) failed: %s", e)

    try:
        r = supabase.table("appointments").select("*", count="exact").in_("status", ["booked", "rescheduled"]).limit(0).execute()
        active_appointments = r.count or 0
    except Exception as e:
        logger.warning("Stats query (active_appointments) failed: %s", e)

    try:
        r = supabase.table("messages").select("*", count="exact").limit(0).execute()
        total_messages = r.count or 0
    except Exception as e:
        logger.warning("Stats query (total_messages) failed: %s", e)

    return StatsResponse(
        calls_today=calls_today,
        calls_this_week=calls_this_week,
        active_appointments=active_appointments,
        total_messages=total_messages,
    )


# ---------- Calls ----------

@router.get("/calls", response_model=PaginatedResponse)
async def list_calls(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str = Query("", description="Search by caller name or phone"),
    outcome: str = Query("", description="Filter by outcome"),
):
    """Paginated call log list with optional search and outcome filter."""
    offset = (page - 1) * per_page

    try:
        q = supabase.table("call_logs").select("*", count="exact")

        if search:
            q = q.or_(f"caller_name.ilike.%{search}%,caller_phone.ilike.%{search}%")
        if outcome:
            q = q.eq("outcome", outcome)

        r = q.order("created_at", desc=True).range(offset, offset + per_page - 1).execute()

        return PaginatedResponse(
            data=r.data or [],
            total=r.count or 0,
            page=page,
            per_page=per_page,
        )
    except Exception as e:
        logger.error("Failed to list calls: %s", e)
        raise HTTPException(status_code=500, detail="Failed to fetch calls")


@router.get("/calls/{call_id}")
async def get_call(call_id: int):
    """Single call with linked appointments and messages."""
    try:
        r = supabase.table("call_logs").select("*").eq("id", call_id).execute()
        if not r.data:
            raise HTTPException(status_code=404, detail="Call not found")

        call = r.data[0]

        # Fetch linked appointments and messages
        appointments = []
        messages = []
        try:
            a = supabase.table("appointments").select("*").eq("call_log_id", call_id).execute()
            appointments = a.data or []
        except Exception:
            pass
        try:
            m = supabase.table("messages").select("*").eq("call_log_id", call_id).execute()
            messages = m.data or []
        except Exception:
            pass

        return {**call, "appointments": appointments, "messages": messages}

    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to get call %s: %s", call_id, e)
        raise HTTPException(status_code=500, detail="Failed to fetch call")


# ---------- Messages ----------

@router.get("/messages", response_model=PaginatedResponse)
async def list_messages(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    urgency: str = Query("", description="Filter by urgency: normal, urgent, low"),
):
    """Paginated messages with optional urgency filter."""
    offset = (page - 1) * per_page

    try:
        q = supabase.table("messages").select("*", count="exact")

        if urgency:
            q = q.eq("urgency", urgency)

        r = q.order("created_at", desc=True).range(offset, offset + per_page - 1).execute()

        return PaginatedResponse(
            data=r.data or [],
            total=r.count or 0,
            page=page,
            per_page=per_page,
        )
    except Exception as e:
        logger.error("Failed to list messages: %s", e)
        raise HTTPException(status_code=500, detail="Failed to fetch messages")


# ---------- Appointments ----------

@router.get("/appointments", response_model=PaginatedResponse)
async def list_appointments(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: str = Query("", description="Filter by status: booked, rescheduled, cancelled"),
    name: str = Query("", description="Filter by caller name (partial match)"),
):
    """Paginated appointments with optional status and name filter."""
    offset = (page - 1) * per_page

    try:
        q = supabase.table("appointments").select("*", count="exact")

        if status:
            q = q.eq("status", status)
        if name:
            q = q.ilike("caller_name", f"%{name}%")

        r = q.order("start_time", desc=True).range(offset, offset + per_page - 1).execute()

        return PaginatedResponse(
            data=r.data or [],
            total=r.count or 0,
            page=page,
            per_page=per_page,
        )
    except Exception as e:
        logger.error("Failed to list appointments: %s", e)
        raise HTTPException(status_code=500, detail="Failed to fetch appointments")


# ---------- Single Appointment ----------

@router.get("/appointments/{appt_id}")
async def get_appointment(appt_id: int):
    """Get a single appointment with linked call log (for service type inference)."""
    try:
        r = supabase.table("appointments").select("*").eq("id", appt_id).execute()
        if not r.data:
            raise HTTPException(status_code=404, detail="Appointment not found")

        appt = r.data[0]

        # Try to get linked call log for service type / context
        call_summary = None
        if appt.get("call_log_id"):
            try:
                cl = supabase.table("call_logs").select("summary").eq("id", appt["call_log_id"]).execute()
                if cl.data:
                    call_summary = cl.data[0].get("summary")
            except Exception:
                pass

        appt["call_summary"] = call_summary
        return appt

    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to get appointment %s: %s", appt_id, e)
        raise HTTPException(status_code=500, detail="Failed to fetch appointment")


# ---------- Update Appointment ----------

class AppointmentUpdate(BaseModel):
    start_time: str | None = None
    end_time: str | None = None
    status: str | None = None
    caller_name: str | None = None

@router.patch("/appointments/{appt_id}")
async def update_appointment(appt_id: int, body: AppointmentUpdate):
    """Update an appointment (time, status, name). Also updates Google Calendar."""
    try:
        r = supabase.table("appointments").select("*").eq("id", appt_id).execute()
        if not r.data:
            raise HTTPException(status_code=404, detail="Appointment not found")

        appt = r.data[0]
        updates: dict = {}

        if body.start_time is not None:
            updates["start_time"] = body.start_time
        if body.end_time is not None:
            updates["end_time"] = body.end_time
        if body.status is not None:
            updates["status"] = body.status
        if body.caller_name is not None:
            updates["caller_name"] = body.caller_name

        if not updates:
            return appt

        # Update Supabase
        supabase.table("appointments").update(updates).eq("id", appt_id).execute()

        # Sync time changes to Google Calendar
        google_event_id = appt.get("google_event_id", "")
        if google_event_id and (body.start_time or body.end_time):
            try:
                from app.services.calendar_service import _get_calendar_service
                from app.config import settings
                service = _get_calendar_service()
                event = service.events().get(
                    calendarId=settings.google_calendar_id,
                    eventId=google_event_id,
                ).execute()
                if body.start_time:
                    event["start"] = {"dateTime": body.start_time, "timeZone": "America/New_York"}
                if body.end_time:
                    event["end"] = {"dateTime": body.end_time, "timeZone": "America/New_York"}
                service.events().update(
                    calendarId=settings.google_calendar_id,
                    eventId=google_event_id,
                    body=event,
                ).execute()
            except Exception as e:
                logger.warning("Failed to sync calendar for appt %s: %s", appt_id, e)

        # Return updated record
        r2 = supabase.table("appointments").select("*").eq("id", appt_id).execute()
        return r2.data[0] if r2.data else {**appt, **updates}

    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to update appointment %s: %s", appt_id, e)
        raise HTTPException(status_code=500, detail="Failed to update appointment")


# ---------- Delete Appointment ----------

@router.delete("/appointments/{appt_id}")
async def delete_appointment(appt_id: int):
    """Cancel an appointment (soft delete) and remove from Google Calendar."""
    try:
        r = supabase.table("appointments").select("*").eq("id", appt_id).execute()
        if not r.data:
            raise HTTPException(status_code=404, detail="Appointment not found")

        appt = r.data[0]

        # Delete from Google Calendar
        google_event_id = appt.get("google_event_id", "")
        if google_event_id:
            try:
                from app.services.calendar_service import _get_calendar_service
                from app.config import settings
                service = _get_calendar_service()
                service.events().delete(
                    calendarId=settings.google_calendar_id,
                    eventId=google_event_id,
                ).execute()
            except Exception as e:
                logger.warning("Failed to delete calendar event for appt %s: %s", appt_id, e)

        # Soft delete in Supabase
        supabase.table("appointments").update({"status": "cancelled"}).eq("id", appt_id).execute()

        return {"ok": True, "id": appt_id}

    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to delete appointment %s: %s", appt_id, e)
        raise HTTPException(status_code=500, detail="Failed to cancel appointment")
