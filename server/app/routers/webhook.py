"""Vapi webhook handler — receives all call events and dispatches actions."""

import json
import logging
import re

from fastapi import APIRouter, Request

from app.database import supabase
from app.services.call_service import save_call_report

logger = logging.getLogger(__name__)

router = APIRouter()

# Load business config at module level
import os
import pathlib

_config_path = pathlib.Path(__file__).parent.parent / "business_config.json"
BUSINESS_CONFIG = {}
if _config_path.exists():
    with open(_config_path) as f:
        BUSINESS_CONFIG = json.load(f)
    logger.info("Loaded business_config.json")
else:
    logger.warning("business_config.json not found — FAQ/business info will be unavailable")


# ---------------------------------------------------------------------------
# Helper: extract caller phone from various Vapi message formats
# ---------------------------------------------------------------------------

def get_caller_phone(message: dict) -> str:
    """Check 3 paths for caller phone number. Returns '' for web calls."""
    call = message.get("call", {})
    customer = call.get("customer", {})

    phone = customer.get("number", "")
    if not phone:
        phone = customer.get("phoneNumber", "")
    if not phone:
        phone = message.get("customer", {}).get("number", "")

    return phone or ""


# ---------------------------------------------------------------------------
# Tool call dispatcher
# ---------------------------------------------------------------------------

# Dispatch table — maps tool names to handler functions
# Handlers are defined further down; wired after definition
TOOL_HANDLERS = {}


def _clean_result(text: str) -> str:
    """Replace newlines with '. ' — Vapi can't parse multi-line tool results."""
    return str(text).replace("\n", ". ")


async def handle_tool_calls(message: dict) -> dict:
    """Process a list of tool calls and return results."""
    tool_call_list = message.get("toolCallList", [])
    results = []

    for tool_call in tool_call_list:
        # Support flat format: name/parameters
        tool_id = tool_call.get("id", "")
        name = tool_call.get("name", "")
        params = tool_call.get("parameters", {})

        # Support nested OpenAI-style: function.name / function.arguments
        function = tool_call.get("function", {})
        if not name and function:
            name = function.get("name", "")
        if not params and function:
            args = function.get("arguments", {})
            # Arguments may arrive as a JSON string
            if isinstance(args, str):
                try:
                    args = json.loads(args)
                except json.JSONDecodeError:
                    args = {}
            params = args

        logger.info("Tool call: %s (id=%s) params=%s", name, tool_id, params)

        # Route to handler
        handler = TOOL_HANDLERS.get(name)
        if handler:
            try:
                result = await handler(params, message)
            except Exception as e:
                logger.error("Tool handler '%s' failed: %s", name, e)
                result = f"Sorry, I encountered an error processing {name}."
        else:
            logger.warning("Unknown tool: %s", name)
            result = f"Unknown function: {name}"

        results.append({
            "toolCallId": tool_id,
            "result": _clean_result(result),
        })

    return {"results": results}


async def handle_function_call(message: dict) -> dict:
    """Legacy single function-call format."""
    name = message.get("functionCall", {}).get("name", "")
    params = message.get("functionCall", {}).get("parameters", {})
    logger.info("Legacy function call: %s params=%s", name, params)

    handler = TOOL_HANDLERS.get(name)
    if handler:
        try:
            result = await handler(params, message)
        except Exception as e:
            logger.error("Function handler '%s' failed: %s", name, e)
            result = f"Sorry, I encountered an error processing {name}."
    else:
        result = f"Unknown function: {name}"

    return {"result": _clean_result(result)}


# ---------------------------------------------------------------------------
# End-of-call report handler
# ---------------------------------------------------------------------------

async def handle_end_of_call_report(message: dict) -> dict:
    """Fires after every call. Save call data to Supabase."""
    call = message.get("call", {})
    caller_phone = get_caller_phone(message)

    # Fields are at TOP LEVEL of message, NOT inside call
    vapi_call_id = call.get("id", "")
    started_at = message.get("startedAt")
    ended_at = message.get("endedAt")
    duration_seconds = message.get("durationSeconds", 0)
    # durationSeconds is a float — round to int
    if isinstance(duration_seconds, float):
        duration_seconds = round(duration_seconds)

    summary = message.get("analysis", {}).get("summary", "") or message.get("summary", "")

    # --- Caller name extraction: 4-tier cascade ---
    caller_name = ""

    # Tier 1: call.customer.name (real phone calls)
    caller_name = call.get("customer", {}).get("name", "")

    # Tier 2: Regex on summary
    if not caller_name and summary:
        name_patterns = [
            r"(?:^|\b)([A-Z][a-z]+ [A-Z][a-z]+) called",
            r"(?:^|\b)([A-Z][a-z]+ [A-Z][a-z]+) (?:wanted|asked|requested|inquired)",
            r"caller (?:named |was |is )?([A-Z][a-z]+ [A-Z][a-z]+)",
        ]
        for pattern in name_patterns:
            match = re.search(pattern, summary)
            if match:
                caller_name = match.group(1)
                break

    # Tier 3: Scan artifact.messages for tool call arguments containing a name
    if not caller_name:
        artifact_messages = message.get("artifact", {}).get("messages", [])
        for msg in artifact_messages:
            for tc in msg.get("toolCalls", []):
                func_args = tc.get("function", {}).get("arguments", {})
                if isinstance(func_args, str):
                    try:
                        func_args = json.loads(func_args)
                    except json.JSONDecodeError:
                        func_args = {}
                name_val = func_args.get("name", "") or func_args.get("caller_name", "")
                if name_val:
                    caller_name = name_val
                    break
            if caller_name:
                break

    # Tier 4: Query Supabase appointments by phone
    if not caller_name and caller_phone:
        try:
            result = supabase.table("appointments") \
                .select("caller_name") \
                .eq("caller_phone", caller_phone) \
                .neq("caller_name", "") \
                .order("created_at", desc=True) \
                .limit(1) \
                .execute()
            if result.data:
                caller_name = result.data[0].get("caller_name", "")
        except Exception as e:
            logger.debug("Name lookup from appointments failed: %s", e)

    # --- Transcript extraction ---
    transcript = []
    artifact = message.get("artifact", {})
    artifact_messages = artifact.get("messages", [])

    if artifact_messages:
        # Structured transcript from artifact.messages
        for msg in artifact_messages:
            role = msg.get("role", "")
            content = msg.get("message", "") or msg.get("content", "")
            if role and content:
                transcript.append({"role": role, "message": content})
    elif artifact.get("transcript"):
        # Fallback: plain text transcript
        transcript = artifact["transcript"]

    # Determine outcome from analysis or default
    outcome = message.get("analysis", {}).get("structuredData", {}).get("outcome", "inquiry")

    # Save to Supabase
    report_data = {
        "vapi_call_id": vapi_call_id,
        "caller_phone": caller_phone,
        "caller_name": caller_name,
        "started_at": started_at,
        "ended_at": ended_at,
        "duration_seconds": duration_seconds,
        "summary": summary,
        "transcript": json.dumps(transcript) if isinstance(transcript, list) else transcript,
        "outcome": outcome,
    }

    saved = save_call_report(report_data)
    logger.info("End-of-call report processed: call_id=%s, caller=%s", vapi_call_id, caller_name or caller_phone or "unknown")
    return {"status": "ok"}


# ---------------------------------------------------------------------------
# Status update handler
# ---------------------------------------------------------------------------

async def handle_status_update(message: dict) -> dict:
    """Log call status changes."""
    status = message.get("status", "unknown")
    call_id = message.get("call", {}).get("id", "unknown")
    logger.info("Call %s status: %s", call_id, status)
    return {"status": "ok"}


# ---------------------------------------------------------------------------
# Tool handlers — Calendar (Phase 4)
# ---------------------------------------------------------------------------

from app.services.calendar_service import (
    check_availability, book_appointment, reschedule_appointment, cancel_appointment,
    _format_date, _format_time, _parse_date,
)
from app.services.sms_service import (
    send_booking_confirmation, send_reschedule_confirmation, send_cancellation_confirmation,
)


async def handle_check_availability(params: dict, message: dict) -> str:
    date_str = params.get("date", "")
    return check_availability(date_str)


async def handle_book_appointment(params: dict, message: dict) -> str:
    date_str = params.get("date", "")
    time_str = params.get("time", "")
    caller_name = params.get("name", "") or params.get("caller_name", "")
    caller_phone = params.get("phone", "") or get_caller_phone(message)

    result = book_appointment(date_str, time_str, caller_name, caller_phone)

    # Send SMS confirmation if booking succeeded
    if "booked" in result.lower() and caller_phone:
        date = _parse_date(date_str)
        if date:
            from app.services.calendar_service import _parse_time
            from datetime import datetime
            appt_time = _parse_time(time_str)
            if appt_time:
                dt = date.replace(hour=appt_time.hour, minute=appt_time.minute)
                send_booking_confirmation(caller_phone, _format_date(dt), _format_time(dt))

    return result


async def handle_reschedule_appointment(params: dict, message: dict) -> str:
    caller_phone = params.get("phone", "") or get_caller_phone(message)
    new_date_str = params.get("new_date", "") or params.get("date", "")
    new_time_str = params.get("new_time", "") or params.get("time", "")
    original_date_str = params.get("original_date", "")

    result = reschedule_appointment(caller_phone, new_date_str, new_time_str, original_date_str)

    # Send SMS if reschedule succeeded
    if "rescheduled" in result.lower() and caller_phone:
        new_date = _parse_date(new_date_str)
        if new_date:
            from app.services.calendar_service import _parse_time
            from datetime import datetime
            new_time = _parse_time(new_time_str)
            if new_time:
                dt = new_date.replace(hour=new_time.hour, minute=new_time.minute)
                send_reschedule_confirmation(caller_phone, _format_date(dt), _format_time(dt))

    return result


async def handle_cancel_appointment(params: dict, message: dict) -> str:
    caller_phone = params.get("phone", "") or get_caller_phone(message)
    date_str = params.get("date", "")

    result = cancel_appointment(caller_phone, date_str)

    # Send SMS if cancellation succeeded
    if "cancelled" in result.lower() and caller_phone:
        send_cancellation_confirmation(caller_phone)

    return result


# ---------------------------------------------------------------------------
# Tool handlers — Receptionist features (Phase 5)
# ---------------------------------------------------------------------------

async def handle_get_business_info(params: dict, message: dict) -> str:
    """Multi-level FAQ/business info lookup."""
    topic = params.get("topic", "").strip().lower()

    if not BUSINESS_CONFIG:
        return "Business information is currently unavailable."

    faqs = BUSINESS_CONFIG.get("faqs", {})
    business = BUSINESS_CONFIG.get("business", {})
    services = BUSINESS_CONFIG.get("services", [])
    booking_hours = BUSINESS_CONFIG.get("booking_hours", {})

    # Direct FAQ match
    if topic in faqs:
        return faqs[topic]

    # Keyword mapping
    keyword_map = {
        "services": lambda: "Our services: " + ". ".join(
            f"{s['name']} ({s['duration']}, {s['price']})" for s in services
        ),
        "pricing": lambda: "Our services and pricing: " + ". ".join(
            f"{s['name']}: {s['price']}" for s in services
        ),
        "price": lambda: "Our services and pricing: " + ". ".join(
            f"{s['name']}: {s['price']}" for s in services
        ),
        "cost": lambda: "Our services and pricing: " + ". ".join(
            f"{s['name']}: {s['price']}" for s in services
        ),
        "hours": lambda: faqs.get("hours", "Our booking hours are Monday to Friday, 9 AM to 5 PM."),
        "schedule": lambda: "Booking hours: " + ". ".join(
            f"{day.title()}: {hours}" for day, hours in booking_hours.items()
        ),
        "contact": lambda: f"You can reach us at {business.get('phone', '')} or email {business.get('email', '')}. Visit us at {business.get('website', '')}.",
        "address": lambda: faqs.get("location", business.get("address", "")),
        "location": lambda: faqs.get("location", business.get("address", "")),
    }

    for keyword, handler in keyword_map.items():
        if keyword in topic:
            return handler()

    # Partial match — search FAQ values for substring
    for faq_key, faq_value in faqs.items():
        if topic in faq_key or faq_key in topic:
            return faq_value

    # Fallback to about text
    return business.get("about", "I don't have specific information about that topic. Would you like me to take a message for the team?")


async def handle_take_message(params: dict, message: dict) -> str:
    """Save a message from the caller."""
    caller_phone = params.get("phone", "") or get_caller_phone(message)
    caller_name = params.get("name", "") or params.get("caller_name", "")
    message_text = params.get("message", "")
    urgency = params.get("urgency", "normal").lower()

    # Validate urgency
    if urgency not in ("normal", "urgent", "low"):
        urgency = "normal"

    if not message_text:
        return "I didn't catch the message. Could you repeat what you'd like me to pass along?"

    try:
        supabase.table("messages").insert({
            "caller_phone": caller_phone,
            "caller_name": caller_name,
            "message_text": message_text,
            "urgency": urgency,
        }).execute()
    except Exception as e:
        logger.error("Failed to save message: %s", e)
        return "I'm sorry, I had trouble saving your message. Could you try again?"

    if urgency == "urgent":
        return "I've marked your message as urgent and our team will be notified right away."
    return "Your message has been recorded and our team will get back to you."


async def handle_lookup_caller(params: dict, message: dict) -> str:
    """Look up caller by phone number and return appointment history."""
    caller_phone = params.get("phone", "") or get_caller_phone(message)

    if not caller_phone:
        return "No phone number available for lookup. This may be a web call."

    try:
        result = supabase.table("appointments") \
            .select("*") \
            .eq("caller_phone", caller_phone) \
            .order("start_time", desc=True) \
            .limit(10) \
            .execute()
    except Exception as e:
        logger.error("Caller lookup failed: %s", e)
        return "I had trouble looking up your records. Let me help you as a new caller."

    if not result.data:
        return f"I don't have any previous records for {caller_phone}. Welcome! How can I help you today?"

    from datetime import datetime
    from zoneinfo import ZoneInfo
    tz = ZoneInfo("America/New_York")
    now = datetime.now(tz)

    # Get name from most recent appointment
    caller_name = ""
    for appt in result.data:
        if appt.get("caller_name"):
            caller_name = appt["caller_name"]
            break

    # Split into upcoming and past
    upcoming = []
    past = []
    for appt in result.data:
        start = datetime.fromisoformat(appt["start_time"]).astimezone(tz) if appt.get("start_time") else None
        if start and start > now and appt.get("status") in ("booked", "rescheduled"):
            upcoming.append(appt)
        else:
            past.append(appt)

    parts = []
    if caller_name:
        parts.append(f"Caller: {caller_name}")

    if upcoming:
        upcoming_strs = []
        for appt in upcoming:
            start = datetime.fromisoformat(appt["start_time"]).astimezone(tz)
            from app.services.calendar_service import _format_date, _format_time
            upcoming_strs.append(f"{_format_date(start)} at {_format_time(start)} ({appt.get('status', 'booked')})")
        parts.append("Upcoming: " + ", ".join(upcoming_strs))

    if past:
        parts.append(f"Past appointments: {len(past)}")

    if not upcoming and not past:
        parts.append("No appointment history found")

    return ". ".join(parts)


# ---------------------------------------------------------------------------
# sendEmail — send confirmation emails via Gmail
# ---------------------------------------------------------------------------

async def handle_send_email(params: dict, message: dict) -> str:
    """Send an email with appointment details via Gmail."""
    to = params.get("to", "")
    subject = params.get("subject", "Carebridge Health Systems — Appointment Update")
    body = params.get("body", "")

    if not to:
        return "I need an email address to send to."
    if not body:
        return "I need a message to include in the email."

    from app.services.email_service import send_email
    return send_email(to, subject, body)


# Register all tool handlers
TOOL_HANDLERS.update({
    "lookupCaller": handle_lookup_caller,
    "checkAvailability": handle_check_availability,
    "bookAppointment": handle_book_appointment,
    "rescheduleAppointment": handle_reschedule_appointment,
    "cancelAppointment": handle_cancel_appointment,
    "getBusinessInfo": handle_get_business_info,
    "takeMessage": handle_take_message,
    "sendEmail": handle_send_email,
})


# ---------------------------------------------------------------------------
# Main webhook endpoint
# ---------------------------------------------------------------------------

@router.post("/webhook/vapi")
async def vapi_webhook(request: Request):
    """Single endpoint for all Vapi events. Dispatches by message type."""
    try:
        body = await request.json()
    except Exception:
        logger.error("Failed to parse webhook JSON body")
        return {"status": "error", "message": "Invalid JSON"}

    # Vapi wraps events in a "message" key, with fallback for unwrapped
    message = body.get("message", body)
    msg_type = message.get("type", "")

    logger.debug("Webhook received: type=%s", msg_type)

    if msg_type == "tool-calls":
        return await handle_tool_calls(message)
    elif msg_type == "function-call":
        return await handle_function_call(message)
    elif msg_type == "end-of-call-report":
        return await handle_end_of_call_report(message)
    elif msg_type == "status-update":
        return await handle_status_update(message)
    else:
        logger.debug("Unhandled webhook type: %s", msg_type)
        return {"status": "ok"}
