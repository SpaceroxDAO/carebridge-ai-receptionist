"""Dashboard API endpoints — JSON data for the Next.js frontend."""

import logging
from datetime import datetime, timedelta

from fastapi import APIRouter, HTTPException, Query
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
):
    """Paginated appointments with optional status filter."""
    offset = (page - 1) * per_page

    try:
        q = supabase.table("appointments").select("*", count="exact")

        if status:
            q = q.eq("status", status)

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
