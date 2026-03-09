"""Google Calendar integration — OAuth 2.0, availability checks, booking CRUD."""

import json
import logging
import re
from datetime import datetime, timedelta, time

from zoneinfo import ZoneInfo

from app.config import settings
from app.database import supabase

logger = logging.getLogger(__name__)

# Constants
TIMEZONE = ZoneInfo("America/New_York")
TZ_NAME = "America/New_York"
BOOKING_START = time(9, 0)   # 9 AM
BOOKING_END = time(17, 0)    # 5 PM
SLOT_DURATION = timedelta(minutes=30)
BOOKING_DAYS = [0, 1, 2, 3, 4]  # Monday–Friday

# Google Calendar API setup
_calendar_service = None


def _get_calendar_service():
    """Build or return cached Google Calendar API service."""
    global _calendar_service
    if _calendar_service:
        return _calendar_service

    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build

    SCOPES = [
        "https://www.googleapis.com/auth/calendar",
        "https://www.googleapis.com/auth/gmail.send",
    ]
    creds = None

    # Check for existing token
    try:
        creds = Credentials.from_authorized_user_file(settings.google_token_file, SCOPES)
    except Exception:
        pass

    # Refresh or run OAuth flow
    if creds and creds.expired and creds.refresh_token:
        try:
            creds.refresh(Request())
        except Exception:
            creds = None

    if not creds or not creds.valid:
        flow = InstalledAppFlow.from_client_secrets_file(settings.google_credentials_file, SCOPES)
        creds = flow.run_local_server(port=0)

    # Save token for next time
    with open(settings.google_token_file, "w") as f:
        f.write(creds.to_json())

    _calendar_service = build("calendar", "v3", credentials=creds)
    logger.info("Google Calendar service initialized")
    return _calendar_service


# ---------------------------------------------------------------------------
# Date parsing
# ---------------------------------------------------------------------------

def _parse_date(date_str: str) -> datetime | None:
    """Parse various date formats the LLM might send."""
    if not date_str:
        return None

    date_str = date_str.strip().lower()
    now = datetime.now(TIMEZONE)

    # Relative dates
    if date_str == "today":
        return now.replace(hour=0, minute=0, second=0, microsecond=0)
    if date_str == "tomorrow":
        return (now + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)

    # Day names: "monday", "tuesday", etc.
    day_names = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
    if date_str in day_names:
        target_day = day_names.index(date_str)
        days_ahead = (target_day - now.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7  # Next occurrence, not today
        return (now + timedelta(days=days_ahead)).replace(hour=0, minute=0, second=0, microsecond=0)

    # "next tuesday" etc.
    next_match = re.match(r"next\s+(\w+)", date_str)
    if next_match:
        day_name = next_match.group(1)
        if day_name in day_names:
            target_day = day_names.index(day_name)
            days_ahead = (target_day - now.weekday()) % 7
            if days_ahead == 0:
                days_ahead = 7
            return (now + timedelta(days=days_ahead)).replace(hour=0, minute=0, second=0, microsecond=0)

    # Strip leading day name prefix: "Monday, March 9" -> "March 9"
    date_str = re.sub(r"^(monday|tuesday|wednesday|thursday|friday|saturday|sunday),?\s*", "", date_str)

    # Strip ordinal suffixes: "9th" -> "9", "1st" -> "1", "2nd" -> "2", "3rd" -> "3"
    date_str = re.sub(r"(\d+)(st|nd|rd|th)\b", r"\1", date_str)

    # ISO format and common formats (with year first, then without year)
    formats = [
        "%Y-%m-%d",
        "%Y-%m-%dT%H:%M:%S",
        "%Y-%m-%dT%H:%M:%SZ",
        "%Y-%m-%dT%H:%M:%S%z",
        "%d/%m/%Y",
        "%m/%d/%Y",
        "%d-%m-%Y",
        "%B %d, %Y",
        "%B %d %Y",
        "%b %d, %Y",
        "%b %d %Y",
        "%d %B %Y",
        "%d %b %Y",
        # Without year — LLM often sends "March 9" or "March 9th"
        "%B %d",
        "%b %d",
    ]

    for fmt in formats:
        try:
            parsed = datetime.strptime(date_str, fmt)
            # Fix past/missing year (strptime defaults to 1900 for no-year formats)
            if parsed.year < now.year:
                parsed = parsed.replace(year=now.year)
                parsed_aware = parsed.replace(tzinfo=TIMEZONE) if parsed.tzinfo is None else parsed
                if parsed_aware < now:
                    parsed = parsed.replace(year=now.year + 1)
            return parsed.replace(tzinfo=TIMEZONE) if parsed.tzinfo is None else parsed
        except ValueError:
            continue

    logger.warning("Could not parse date: %s", date_str)
    return None


def _parse_time(time_str: str) -> time | None:
    """Parse time strings like '10:00 AM', '14:30', '2pm'."""
    if not time_str:
        return None

    time_str = time_str.strip().lower()

    # "2pm", "10am"
    match = re.match(r"(\d{1,2})\s*(am|pm)", time_str)
    if match:
        hour = int(match.group(1))
        if match.group(2) == "pm" and hour != 12:
            hour += 12
        if match.group(2) == "am" and hour == 12:
            hour = 0
        return time(hour, 0)

    # "2:30pm", "10:00 am"
    match = re.match(r"(\d{1,2}):(\d{2})\s*(am|pm)?", time_str)
    if match:
        hour = int(match.group(1))
        minute = int(match.group(2))
        if match.group(3) == "pm" and hour != 12:
            hour += 12
        if match.group(3) == "am" and hour == 12:
            hour = 0
        return time(hour, minute)

    return None


def _format_time(dt: datetime) -> str:
    """Format datetime to readable time like '10:00 AM'."""
    hour = dt.hour
    minute = dt.minute
    period = "AM" if hour < 12 else "PM"
    display_hour = hour if hour <= 12 else hour - 12
    if display_hour == 0:
        display_hour = 12
    return f"{display_hour}:{minute:02d} {period}"


def _format_date(dt: datetime) -> str:
    """Format datetime to readable date like 'Monday, March 10'."""
    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    month_names = ["January", "February", "March", "April", "May", "June",
                   "July", "August", "September", "October", "November", "December"]
    return f"{day_names[dt.weekday()]}, {month_names[dt.month - 1]} {dt.day}"


# ---------------------------------------------------------------------------
# Check availability
# ---------------------------------------------------------------------------

def check_availability(date_str: str) -> str:
    """Get available 30-min slots for a given date."""
    date = _parse_date(date_str)
    if not date:
        return f"I couldn't understand the date '{date_str}'. Could you try again with a format like 'March 10' or 'next Tuesday'?"

    # Check if it's a booking day
    if date.weekday() not in BOOKING_DAYS:
        return f"{_format_date(date)} is a {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][date.weekday()]}. We're only open Monday to Friday."

    now = datetime.now(TIMEZONE)

    # Build all possible slots for the day
    day_start = date.replace(hour=BOOKING_START.hour, minute=BOOKING_START.minute, second=0, microsecond=0, tzinfo=TIMEZONE)
    day_end = date.replace(hour=BOOKING_END.hour, minute=BOOKING_END.minute, second=0, microsecond=0, tzinfo=TIMEZONE)

    slots = []
    current = day_start
    while current + SLOT_DURATION <= day_end:
        # Skip past slots if checking today
        if date.date() == now.date() and current <= now:
            current += SLOT_DURATION
            continue
        slots.append(current)
        current += SLOT_DURATION

    if not slots:
        return f"There are no available slots on {_format_date(date)}. All time slots have passed or the day is fully booked."

    # Check Google Calendar for busy times
    try:
        service = _get_calendar_service()
        body = {
            "timeMin": day_start.isoformat(),
            "timeMax": day_end.isoformat(),
            "timeZone": TZ_NAME,
            "items": [{"id": settings.google_calendar_id}],
        }
        result = service.freebusy().query(body=body).execute()
        busy_times = result.get("calendars", {}).get(settings.google_calendar_id, {}).get("busy", [])
    except Exception as e:
        logger.error("FreeBusy query failed: %s", e)
        busy_times = []

    # Remove busy slots
    available = []
    for slot in slots:
        slot_end = slot + SLOT_DURATION
        is_busy = False
        for busy in busy_times:
            busy_start = datetime.fromisoformat(busy["start"].replace("Z", "+00:00")).astimezone(TIMEZONE)
            busy_end = datetime.fromisoformat(busy["end"].replace("Z", "+00:00")).astimezone(TIMEZONE)
            if slot < busy_end and slot_end > busy_start:
                is_busy = True
                break
        if not is_busy:
            available.append(slot)

    if not available:
        return f"Unfortunately, there are no available slots on {_format_date(date)}. Would you like to check another day?"

    # Format available times
    time_list = ", ".join(_format_time(s) for s in available)
    return f"Available slots on {_format_date(date)}: {time_list}"


# ---------------------------------------------------------------------------
# Book appointment
# ---------------------------------------------------------------------------

def book_appointment(date_str: str, time_str: str, caller_name: str, caller_phone: str) -> str:
    """Book a 30-minute appointment."""
    date = _parse_date(date_str)
    if not date:
        return f"I couldn't understand the date '{date_str}'. Could you try a format like 'March 10' or 'next Tuesday'?"

    appt_time = _parse_time(time_str)
    if not appt_time:
        return f"I couldn't understand the time '{time_str}'. Could you try a format like '10:00 AM' or '2:30 PM'?"

    # Build start/end datetimes
    start_dt = date.replace(hour=appt_time.hour, minute=appt_time.minute, second=0, microsecond=0, tzinfo=TIMEZONE)
    end_dt = start_dt + SLOT_DURATION
    now = datetime.now(TIMEZONE)

    # Validate: not in the past
    if start_dt < now:
        return "That time has already passed. Could you pick a future time?"

    # Validate: within booking hours
    if appt_time < BOOKING_START or appt_time >= BOOKING_END:
        return f"Our booking hours are {_format_time(datetime.combine(date, BOOKING_START))} to {_format_time(datetime.combine(date, BOOKING_END))}, Monday to Friday."

    # Validate: booking day
    if start_dt.weekday() not in BOOKING_DAYS:
        return "We're only open Monday to Friday. Could you pick a weekday?"

    # Duplicate booking guard: check if caller already has an upcoming appointment
    if caller_phone:
        try:
            existing = supabase.table("appointments") \
                .select("start_time") \
                .eq("caller_phone", caller_phone) \
                .eq("status", "booked") \
                .gte("start_time", now.isoformat()) \
                .limit(1) \
                .execute()
            if existing.data:
                existing_time = existing.data[0]["start_time"]
                return f"You already have an upcoming appointment. Would you like to reschedule that one instead, or book an additional appointment?"
        except Exception as e:
            logger.debug("Duplicate check failed: %s", e)

    # Create Google Calendar event
    try:
        service = _get_calendar_service()
        event = {
            "summary": f"Appointment - {caller_name}" if caller_name else "Appointment",
            "description": f"Phone: {caller_phone}" if caller_phone else "Web booking",
            "start": {"dateTime": start_dt.isoformat(), "timeZone": TZ_NAME},
            "end": {"dateTime": end_dt.isoformat(), "timeZone": TZ_NAME},
        }
        created = service.events().insert(calendarId=settings.google_calendar_id, body=event).execute()
        google_event_id = created.get("id", "")
    except Exception as e:
        logger.error("Failed to create calendar event: %s", e)
        return "I'm sorry, I had trouble booking that appointment. Please try again."

    # Save to Supabase
    try:
        supabase.table("appointments").insert({
            "google_event_id": google_event_id,
            "caller_phone": caller_phone,
            "caller_name": caller_name,
            "start_time": start_dt.isoformat(),
            "end_time": end_dt.isoformat(),
            "status": "booked",
        }).execute()
    except Exception as e:
        logger.error("Failed to save appointment to database: %s", e)

    return f"Your appointment is booked for {_format_date(start_dt)} at {_format_time(start_dt)}. You'll receive a confirmation shortly."


# ---------------------------------------------------------------------------
# Reschedule appointment
# ---------------------------------------------------------------------------

def reschedule_appointment(caller_phone: str, new_date_str: str, new_time_str: str, original_date_str: str = "") -> str:
    """Reschedule an existing appointment to a new date/time."""
    if not caller_phone:
        return "I need your phone number to look up your appointment. Could you provide it?"

    # Find upcoming appointments
    now = datetime.now(TIMEZONE)
    try:
        result = supabase.table("appointments") \
            .select("*") \
            .eq("caller_phone", caller_phone) \
            .eq("status", "booked") \
            .gte("start_time", now.isoformat()) \
            .order("start_time") \
            .execute()
    except Exception as e:
        logger.error("Failed to look up appointments: %s", e)
        return "I had trouble looking up your appointments. Please try again."

    if not result.data:
        return "I don't see any upcoming appointments for your number. Would you like to book a new one?"

    # Match appointment
    appointment = _find_matching_appointment(result.data, original_date_str)
    if not appointment:
        appt_list = _format_appointment_list(result.data)
        return f"I found multiple appointments: {appt_list}. Which one would you like to reschedule?"

    # Parse new date/time
    new_date = _parse_date(new_date_str)
    if not new_date:
        return f"I couldn't understand the new date '{new_date_str}'."

    new_time = _parse_time(new_time_str)
    if not new_time:
        return f"I couldn't understand the new time '{new_time_str}'."

    new_start = new_date.replace(hour=new_time.hour, minute=new_time.minute, second=0, microsecond=0, tzinfo=TIMEZONE)
    new_end = new_start + SLOT_DURATION

    if new_start < now:
        return "That time has already passed. Could you pick a future time?"

    if new_time < BOOKING_START or new_time >= BOOKING_END:
        return f"Our booking hours are {_format_time(datetime.combine(new_date, BOOKING_START))} to {_format_time(datetime.combine(new_date, BOOKING_END))}."

    if new_start.weekday() not in BOOKING_DAYS:
        return "We're only open Monday to Friday."

    # Update Google Calendar
    google_event_id = appointment.get("google_event_id", "")
    if google_event_id:
        try:
            service = _get_calendar_service()
            event = service.events().get(calendarId=settings.google_calendar_id, eventId=google_event_id).execute()
            event["start"] = {"dateTime": new_start.isoformat(), "timeZone": TZ_NAME}
            event["end"] = {"dateTime": new_end.isoformat(), "timeZone": TZ_NAME}
            service.events().update(calendarId=settings.google_calendar_id, eventId=google_event_id, body=event).execute()
        except Exception as e:
            logger.error("Failed to update calendar event: %s", e)
            return "I had trouble updating the calendar. Please try again."

    # Update Supabase
    try:
        supabase.table("appointments") \
            .update({"start_time": new_start.isoformat(), "end_time": new_end.isoformat(), "status": "rescheduled"}) \
            .eq("id", appointment["id"]) \
            .execute()
    except Exception as e:
        logger.error("Failed to update appointment in database: %s", e)

    return f"Your appointment has been rescheduled to {_format_date(new_start)} at {_format_time(new_start)}."


# ---------------------------------------------------------------------------
# Cancel appointment
# ---------------------------------------------------------------------------

def cancel_appointment(caller_phone: str, date_str: str = "") -> str:
    """Cancel an existing appointment."""
    if not caller_phone:
        return "I need your phone number to look up your appointment."

    now = datetime.now(TIMEZONE)
    try:
        result = supabase.table("appointments") \
            .select("*") \
            .eq("caller_phone", caller_phone) \
            .in_("status", ["booked", "rescheduled"]) \
            .gte("start_time", now.isoformat()) \
            .order("start_time") \
            .execute()
    except Exception as e:
        logger.error("Failed to look up appointments: %s", e)
        return "I had trouble looking up your appointments. Please try again."

    if not result.data:
        return "I don't see any upcoming appointments for your number."

    appointment = _find_matching_appointment(result.data, date_str)
    if not appointment:
        appt_list = _format_appointment_list(result.data)
        return f"I found multiple appointments: {appt_list}. Which one would you like to cancel?"

    # Delete from Google Calendar
    google_event_id = appointment.get("google_event_id", "")
    if google_event_id:
        try:
            service = _get_calendar_service()
            service.events().delete(calendarId=settings.google_calendar_id, eventId=google_event_id).execute()
        except Exception as e:
            logger.error("Failed to delete calendar event: %s", e)

    # Soft delete in Supabase
    try:
        supabase.table("appointments") \
            .update({"status": "cancelled"}) \
            .eq("id", appointment["id"]) \
            .execute()
    except Exception as e:
        logger.error("Failed to update appointment status: %s", e)

    start = datetime.fromisoformat(appointment["start_time"]).astimezone(TIMEZONE) if appointment.get("start_time") else None
    if start:
        return f"Your appointment on {_format_date(start)} at {_format_time(start)} has been cancelled."
    return "Your appointment has been cancelled."


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _find_matching_appointment(appointments: list, date_str: str = "") -> dict | None:
    """Find the right appointment — single match or match by date."""
    if len(appointments) == 1:
        return appointments[0]

    if not date_str:
        return None

    target_date = _parse_date(date_str)
    if not target_date:
        return None

    for appt in appointments:
        appt_start = datetime.fromisoformat(appt["start_time"]).astimezone(TIMEZONE)
        if appt_start.date() == target_date.date():
            return appt

    return None


def _format_appointment_list(appointments: list) -> str:
    """Format a list of appointments for the caller."""
    parts = []
    for appt in appointments:
        start = datetime.fromisoformat(appt["start_time"]).astimezone(TIMEZONE)
        parts.append(f"{_format_date(start)} at {_format_time(start)}")
    return ", ".join(parts)
