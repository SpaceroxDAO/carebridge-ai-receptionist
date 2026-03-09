"""Application settings loaded from environment variables."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Supabase
    supabase_url: str = ""
    supabase_key: str = ""

    # Google Calendar
    google_calendar_id: str = "primary"
    google_credentials_file: str = "credentials.json"
    google_token_file: str = "token.json"

    # Twilio
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_phone_number: str = ""

    # Vapi
    vapi_api_key: str = ""

    # App
    environment: str = "development"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


# Shared settings instance
settings = Settings()
