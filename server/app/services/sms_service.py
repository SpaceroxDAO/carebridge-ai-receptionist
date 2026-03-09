"""Twilio SMS confirmations — never raises, never breaks bookings."""

import logging

from app.config import settings

logger = logging.getLogger(__name__)

# Graceful init — if Twilio creds missing, SMS is silently disabled
_client = None
try:
    if settings.twilio_account_sid and settings.twilio_auth_token:
        from twilio.rest import Client
        _client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
        logger.info("Twilio SMS client initialized")
    else:
        logger.warning("Twilio credentials not configured — SMS disabled")
except Exception as e:
    logger.warning("Twilio init failed: %s — SMS disabled", e)


def send_sms(to: str, body: str) -> bool:
    """Send an SMS. Never raises — returns True/False."""
    if not _client:
        logger.debug("SMS skipped (client not initialized)")
        return False
    if not to:
        logger.debug("SMS skipped (no phone number)")
        return False

    try:
        _client.messages.create(
            body=body,
            from_=settings.twilio_phone_number,
            to=to,
        )
        logger.info("SMS sent to %s", to)
        return True
    except Exception as e:
        logger.error("SMS failed to %s: %s", to, e)
        return False


def send_booking_confirmation(to: str, date_str: str, time_str: str) -> bool:
    body = f"Your appointment is confirmed for {date_str} at {time_str}. If you need to reschedule or cancel, please call us back."
    return send_sms(to, body)


def send_reschedule_confirmation(to: str, new_date_str: str, new_time_str: str) -> bool:
    body = f"Your appointment has been rescheduled to {new_date_str} at {new_time_str}. If you need anything else, please call us back."
    return send_sms(to, body)


def send_cancellation_confirmation(to: str) -> bool:
    body = "Your appointment has been cancelled. If you'd like to rebook, please call us anytime."
    return send_sms(to, body)
