"""Gmail integration — sends emails via Google OAuth (shared credentials with calendar)."""

import base64
import logging
from email.mime.text import MIMEText

from app.config import settings

logger = logging.getLogger(__name__)


def _get_gmail_service():
    """Build Gmail API service using the shared Google OAuth token."""
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build

    SCOPES = [
        "https://www.googleapis.com/auth/calendar",
        "https://www.googleapis.com/auth/gmail.send",
    ]

    creds = None
    try:
        creds = Credentials.from_authorized_user_file(settings.google_token_file, SCOPES)
    except Exception:
        pass

    if creds and creds.expired and creds.refresh_token:
        try:
            creds.refresh(Request())
        except Exception:
            logger.error("Failed to refresh Google token for Gmail")
            return None

    if not creds or not creds.valid:
        logger.error("No valid Google credentials for Gmail — re-run OAuth flow")
        return None

    return build("gmail", "v1", credentials=creds)


def send_email(to: str, subject: str, body: str) -> str:
    """Send an email via Gmail. Returns a confirmation or error message."""
    try:
        service = _get_gmail_service()
        if not service:
            return "Sorry, I wasn't able to send the email right now. Please try again later."

        message = MIMEText(body)
        message["to"] = to
        message["subject"] = subject

        raw = base64.urlsafe_b64encode(message.as_bytes()).decode()
        result = service.users().messages().send(
            userId="me",
            body={"raw": raw},
        ).execute()

        logger.info("Email sent to %s (message ID: %s)", to, result.get("id"))
        return f"Email sent successfully to {to}."

    except Exception as e:
        logger.error("Failed to send email to %s: %s", to, e)
        return "Sorry, there was a problem sending the email. Please try again later."
