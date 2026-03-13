-- AI Receptionist — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor > New query)

-- Call logs: one row per completed call
CREATE TABLE IF NOT EXISTS call_logs (
    id BIGSERIAL PRIMARY KEY,
    vapi_call_id TEXT UNIQUE,
    caller_phone TEXT DEFAULT '',
    caller_name TEXT DEFAULT '',
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    duration_seconds INTEGER DEFAULT 0,
    summary TEXT DEFAULT '',
    transcript JSONB DEFAULT '[]'::jsonb,
    outcome TEXT DEFAULT 'inquiry',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Appointments: linked to call_logs
CREATE TABLE IF NOT EXISTS appointments (
    id BIGSERIAL PRIMARY KEY,
    google_event_id TEXT UNIQUE,
    caller_phone TEXT DEFAULT '',
    caller_name TEXT DEFAULT '',
    start_time TIMESTAMPTZ,
    end_time TIMESTAMPTZ,
    status TEXT DEFAULT 'booked',
    call_log_id BIGINT REFERENCES call_logs(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Messages: taken by the AI when caller wants to leave a message
CREATE TABLE IF NOT EXISTS messages (
    id BIGSERIAL PRIMARY KEY,
    caller_phone TEXT DEFAULT '',
    caller_name TEXT DEFAULT '',
    message_text TEXT DEFAULT '',
    urgency TEXT DEFAULT 'normal',
    call_log_id BIGINT REFERENCES call_logs(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Structured outputs from Vapi (captured per-call)
ALTER TABLE call_logs ADD COLUMN IF NOT EXISTS structured_outputs JSONB DEFAULT '{}'::jsonb;

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_call_logs_caller_phone ON call_logs(caller_phone);
CREATE INDEX IF NOT EXISTS idx_call_logs_created_at ON call_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_caller_phone ON appointments(caller_phone);
CREATE INDEX IF NOT EXISTS idx_appointments_start_time ON appointments(start_time DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
