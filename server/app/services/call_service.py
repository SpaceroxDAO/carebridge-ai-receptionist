"""Save end-of-call reports to Supabase."""

import logging

from app.database import supabase

logger = logging.getLogger(__name__)


def save_call_report(data: dict) -> dict:
    """Insert a call log row. Only includes non-empty fields."""
    row = {k: v for k, v in data.items() if v not in (None, "", [], {})}

    if not row:
        logger.warning("save_call_report called with empty data")
        return {}

    try:
        result = supabase.table("call_logs").insert(row).execute()
        logger.info("Saved call report: vapi_call_id=%s", row.get("vapi_call_id", "unknown"))
        return result.data[0] if result.data else {}
    except Exception as e:
        logger.error("Failed to save call report: %s", e)
        return {}
