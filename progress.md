# Progress

## Current Status
**Phase 7 — Dashboard Frontend (Next.js)** | Done

## Phase Overview

| Phase | Description | Status |
|-------|-------------|--------|
| 0 | Pre-build: accounts, credentials, prerequisites | Done |
| 1 | Project Foundation (FastAPI + config + health check) | Done |
| 2 | Database Setup (Supabase tables + schemas) | Done |
| 3 | Vapi Webhook Handler (receive/dispatch events) | Done |
| 4 | Google Calendar & Twilio Integration | Done |
| 5 | Receptionist Features (FAQ, messages, caller lookup) | Done |
| 5.5 | Vapi Integration & Live Test | Done |
| 6 | Dashboard API Endpoints | Done |
| 7 | Dashboard Frontend (Next.js) | Done |
| 8 | Deploy-Ready Polish | Not started |

## Completed Phases
- **Phase 0**: All accounts, credentials, local prereqs, Vapi tooling (CLI, MCP, 8 skills) ready. Railway deferred to Phase 8.
- **Phase 1**: Project skeleton, config.py, main.py, .gitignore, .env. Server starts, /health OK. supabase pin changed to >=2.11.0 (2.4.x conflicted with httpx).
- **Phase 2**: database.py, supabase_schema.sql (3 tables + indexes), Pydantic schemas. All tables verified.
- **Phase 3**: webhook.py dispatcher (4 event types), call_service.py. All tested via curl.
- **Phase 4**: calendar_service.py (OAuth, CRUD, FreeBusy), sms_service.py (Twilio). All wired into webhook. Google Calendar verified live.
- **Phase 5**: business_config.json (24 FAQs, 8 services with descriptions/prep), getBusinessInfo (multi-level lookup), takeMessage, lookupCaller. All 7 tools verified via curl.

## Active Phase: 5.5 — Vapi Integration & Live Test

| Task | Status | Notes |
|------|--------|-------|
| 5.5.1 Expose via ngrok | Done | URL: https://consequently-unattainable-niels.ngrok-free.dev (free tier, changes on restart) |
| 5.5.2 Create Vapi assistant | Done | ID: 3ad82b6d-92b7-4fd4-8934-3344cb7ed52c |
| 5.5.3 Test and debug | In progress | See "Testing & Tuning Log" below |

### Vapi Assistant Config
- **Model**: OpenAI gpt-4o, temperature 0.7
- **Voice**: ElevenLabs (7YaUDeaStRuoYg3FKsmU)
- **Transcriber**: Deepgram Nova 3, English
- **Server URL**: ngrok tunnel -> localhost:8000/webhook/vapi
- **Timezone**: America/New_York (both server + Liquid template in prompt)
- **9 tools**: lookupCaller, checkAvailability, bookAppointment, rescheduleAppointment, cancelAppointment, getBusinessInfo, takeMessage, send_text_tool, sendEmail — all standalone Vapi tools (visible in dashboard Functions tab), referenced via model.toolIds
- **Knowledge base**: business_config.json uploaded as Vapi knowledge base (visible in Files tab)

### Testing & Tuning Log

**Test Call 1** — Booking flow (web call from dashboard)
- Result: Mostly successful, booking completed
- Issues found & fixed:
  1. **Date parser couldn't handle LLM formats** — "Monday, March 9", "March 9" (no year), "March 9th" (ordinal) all failed. bookAppointment retried 3x before succeeding with "March 9, 2026". **Fixed**: Added ordinal suffix stripping, day-name prefix stripping, and no-year format support to `_parse_date()`.
  2. **Excessive filler messages** — Vapi default ToolMessageStart ("Hold on a sec", "Give me a moment", "Just a sec") fired on every tool call, stacking up. **Fixed**: Added custom `messages` per tool — fast tools are silent, slower tools get one natural message. Delayed messages only trigger after 2s.
  3. **Call ended too fast** — Emma hung up immediately after booking confirmation. **Fixed**: Rewrote system prompt with Interaction Wrap-Up rules requiring "anything else?" before ending.

**System Prompt Overhaul** (based on Adam's proven prompt patterns)
- Added natural conversation guidelines (fillers, pauses, empathy, ElevenLabs-optimized)
- Added confirmation rules (spell back names, read back phone digits)
- Added memory rules (never re-ask info already provided)
- Added appointment booking flow (ask service type, one step at a time, confirm before booking)
- Added wrap-up rules (summarize, ask if anything else, don't rush to end)
- NEVER rules: no format requests, no "looks correct", no markdown, no multi-step dumps

**Test Calls 2-5** — SMS, MCP email, and server-side email attempts
- **SMS (send_text_tool)**: Twilio accepted API calls but carriers silently dropped messages — US A2P 10DLC registration required. Vapi free number also didn't work for SMS.
- **MCP email (Zapier)**: MCP tool had empty parameters schema `{}`, model couldn't figure out how to call it. When called, Vapi disconnected during long MCP execution. Abandoned approach.
- **Server-side sendEmail**: Built Gmail API tool. First attempt: Gmail API not enabled (403). After enabling: OAuth token missing gmail.send scope. After re-auth: tool worked successfully, email delivered.
- **Caller verification issues**: Emma kept asking for phone number (should use caller ID). Fixed in prompt. Emma asked "new or returning?" for obvious reschedule/cancel — fixed with smart skip logic. Then over-corrected by removing the question entirely — restored with nuanced approach.

**Business Config Expanded**
- FAQs: 12 -> 24 topics (added prescriptions, wait times, accessibility, children, patient portal, lab results, second opinions, mental health/crisis, billing, what to bring, flu shots, appointment durations)
- Services: Added full descriptions and preparation instructions for each
- Business info: Added nurse hotline, patient portal URL, pharmacy number

**Timezone Change**
- Changed from Europe/London to America/New_York (both calendar_service.py and Liquid template)

### Safe Update Workflow
- Created `update_assistant.py` — always GETs current config before PATCHing, merges changes, never overwrites UI edits
- Usage: `python3.11 update_assistant.py` (show config), `--prompt FILE`, `--server-url URL`, `--show-tools`, `--set-tool-ids ID1,ID2,...`, `--upload-file FILE`
- **HARD RULE**: ALL assistant/tool updates MUST go through this script. NEVER use raw API calls. If the script doesn't support something, add a new flag first.
- Rule documented in CLAUDE.md and MEMORY.md to prevent bypassing across sessions

## Infrastructure Notes
- Server: `python3.11 -m uvicorn app.main:app --host 0.0.0.0 --port 8000`
- Ngrok: `ngrok http 8000` (free tier — URL changes on restart, must update all standalone tool URLs + assistant serverUrl)
- Use `python3.11 update_assistant.py --server-url <new-url>` to update all standalone tool URLs + assistant serverUrl at once after ngrok restart
- Server logs: `/tmp/server.log`
- Google OAuth token saved in `server/token.json` (auto-refreshes) — shared by Calendar + Gmail APIs
- Google OAuth consent screen in test mode, test user: adamxboyle@gmail.com
- Gmail API enabled in Google Cloud Console, scopes: `calendar` + `gmail.send`

## Key Setup Notes
- macOS environment — no Windows gotchas needed
- Use `python3.11` (Homebrew) not `python3` (system 3.9.6) for all commands
- Demo niche: "Carebridge Health Systems" — national healthcare system
- Timezone: America/New_York (Eastern)
- **Architecture choice**: Single assistant + 7 tools + prompt-based routing (not workflows or squads)

## Deferred to Post-Deployment
Per plan.md: API auth, webhook signature verification, call transfer, voicemail routing, reminder SMS, multi-calendar, email notifications, weekly analytics, granular error handling.

## Ad-hoc Changes
- **Landing page + chat widget**: Built Carebridge landing page (patient portal + provider login), restructured Next.js with route groups `(dashboard)`, built custom Vapi chat widget calling `/chat/web` API with SSE streaming (the official VapiWidget SDK v0.1.1 has a bug causing 400 errors). Diagnosed trailing `\n` in Vercel env vars breaking UUID validation.
- **Interactive appointments**: Added PATCH/DELETE appointment endpoints with Google Calendar sync, interactive appointment cards (reschedule/cancel/rebook), SERVICE_TYPES from business_config.json
- **Patient detail page**: `/patients/[id]` with real API appointments + mocked EHR data for Adam Boyle (vitals, encounters, medications, labs, immunizations, billing)
- **API enhancements**: Added `name` filter to GET /api/appointments, single appointment endpoint, PATCH/DELETE with Google Calendar sync
- Created DEMO_STORY.md (not in original plan.md) — comprehensive demo presentation guide
- Created DEMO_PREP.md in parent /Vapi/ directory — initial research notes
- Installed Vapi CLI, MCP server, and 8 Claude Code skills
- Expanded business_config.json well beyond original plan (24 FAQs, service descriptions)
- Created update_assistant.py safe updater (not in original plan)
- Custom tool filler messages (not in original plan)
- Migrated 7 inline tools → standalone Vapi tools (visible in dashboard Functions tab for demos)
- Uploaded business_config.json as Vapi knowledge base (visible in Files tab for demos)
- Added `--set-tool-ids` and `--upload-file` flags to update_assistant.py
- Added HARD RULE to CLAUDE.md: all assistant updates must go through update_assistant.py
- Built email confirmation tool (sendEmail) — Gmail API via shared Google OAuth token
- Created `server/app/services/email_service.py` (Gmail send via OAuth)
- Added `sendEmail` handler to webhook.py (tool #8)
- Added `gmail.send` scope to Google OAuth (calendar_service.py + email_service.py)
- Fixed timezone bug in webhook.py (Europe/London → America/New_York in lookupCaller handler)
- Removed broken MCP tool reference from assistant toolIds (was causing call.start.error-get-assistant)
- SMS tool (send_text_tool) added as standalone Vapi tool (#9) — works but US delivery blocked without A2P 10DLC registration
- Multiple system prompt iterations: SMS/email confirmation offers, caller verification flow (never ask phone, use caller ID, name+DOB verification, new/returning logic with smart skip for reschedule/cancel)

## Plan Amendments
- Niche changed from dental practice ("Riverside Dental Care") to healthcare system ("Carebridge Health Systems")
- Timezone changed from Europe/London to America/New_York

## Phase 6: Dashboard API Endpoints — Done

Built `server/app/routers/api.py` with 5 endpoints, all verified via curl:

| Endpoint | Features |
|----------|----------|
| `GET /api/stats` | calls_today, calls_this_week, active_appointments, total_messages |
| `GET /api/calls` | Paginated, search by name/phone, outcome filter |
| `GET /api/calls/{id}` | Single call + linked appointments & messages, 404 handling |
| `GET /api/messages` | Paginated, urgency filter |
| `GET /api/appointments` | Paginated, status filter |

## Phase 7: Dashboard Frontend (Next.js) — Done

Scaffolded Next.js 16 + TypeScript + Tailwind v4 + shadcn/ui (new-york). Build passes, dev server runs at localhost:3000.

| Component | Description |
|-----------|-------------|
| globals.css | Teal-600 oklch primary override |
| lib/types.ts | CallLog, Appointment, Message, Stats, PaginatedResponse |
| lib/api.ts | Typed fetch wrapper for all 5 API endpoints |
| lib/formatters.ts | Date, time, duration, phone formatting |
| lib/use-polling.ts | 10s auto-refresh hook |
| components/sidebar.tsx | 4-nav sidebar with active teal highlight |
| components/stat-card.tsx | Stat card with icon |
| components/call-card.tsx | Clickable call card with outcome badge |
| components/transcript.tsx | Chat-style transcript viewer (gray AI / teal caller) |
| components/outcome-badge.tsx | Color-coded outcome badges |
| components/urgency-badge.tsx | Color-coded urgency badges |
| app/page.tsx | Home: 4 stat cards + 5 recent calls |
| app/calls/page.tsx | Call list: search, outcome filter, pagination |
| app/calls/[id]/page.tsx | Call detail: summary, transcript, linked records |
| app/messages/page.tsx | Messages: urgency filter, pagination |
| app/appointments/page.tsx | Appointments: status filter, pagination |

## EHR Mock Pages — Done

Added 6 EHR/EMR demo pages with comprehensive dummy data to showcase integration capability during demos. All use static mock data (only AI Receptionist pages use real API data).

| Page | Description |
|------|-------------|
| /patients | Patient directory — search, demographics, conditions, allergies |
| /encounters | Clinical encounters — SOAP notes, status filters |
| /medications | Medication list — Rx details, prescriber, refills |
| /labs | Lab results — test values with HIGH/LOW/CRITICAL flags |
| /billing | Claims & billing — CPT codes, billed/paid, status filters |
| /analytics | System analytics — 8 KPI cards + department performance table |

Sidebar restructured into 3 sections: AI Receptionist, Clinical, Operations.
Mock data in `dashboard/lib/mock-data.ts` (8 patients, 7 encounters, 16 meds, 6 labs, 8 claims).

**Deployed**: https://dashboard-lime-mu-42.vercel.app
**GitHub**: pushed to SpaceroxDAO/carebridge-ai-receptionist (starter-with-plan branch)

## Deployed Dashboard Features
- **Landing page**: https://dashboard-lime-mu-42.vercel.app — Carebridge branded, patient/provider login portals, services grid, Emma AI promo section
- **Vapi chat widget**: Custom-built chat component using Vapi `/chat/web` API with SSE streaming. Branded header, typing indicators, session continuity.
- **Interactive appointments**: Reschedule (with date/time/service type pickers), cancel (soft delete + Google Calendar sync), rebook cancelled appointments
- **Patient detail**: Real appointment data from API + mocked EHR data (Adam Boyle demo record)
- **Route structure**: Landing page at `/`, dashboard behind `(dashboard)` route group with sidebar at `/overview`, `/calls`, `/appointments`, etc.

## What's Next
**Phase 8: Deploy-Ready Polish** — Railway deployment config, logging migration.
