# CLAUDE.md

## About You
- **Name**: Adam
- **Background**: Conversational AI / voice AI space (Cognigy experience). Comfortable with technical concepts, APIs, and integrations.
- **Current goal**: Preparing for a Solutions Engineer interview at Vapi. Building a live demo of an AI-powered voice agent for inbound appointment scheduling to present to a mock VP of Operations and technical lead.
- **Experience level**: Technical but not primarily a developer — strong on architecture, integrations, and presenting technical solutions to business stakeholders. Comfortable following guided build plans.
- **Platform**: macOS (Darwin)
- **Preferences**: Explain things clearly, keep it practical. No unnecessary complexity. Focus on getting the demo working and being able to defend the build in the interview.
- **Demo niche**: "Carebridge Health Systems" — a massive national healthcare system (150+ hospitals, 1,800 clinics, 22 states). Adapted from the dental practice template — same architecture, only business_config.json and Vapi system prompt change. Full demo story documented in DEMO_STORY.md.

## The Plan & Progress System

This project uses two tracking files that live alongside this CLAUDE.md:

- **plan.md** — The build roadmap and single source of truth
- **progress.md** — The living tracker of what's been done and what's next

### plan.md Rules

plan.md defines every phase and task for the entire build. Follow it strictly:

- NEVER make up what to do next — always refer to plan.md for the next task
- If a task isn't in plan.md, don't do it unless I explicitly ask
- Do not skip ahead or improvise — follow the plan in order
- plan.md CAN be updated, but ONLY with my explicit approval
- If you discover a better approach, a blocker, or a necessary change — explain the situation and wait for my go-ahead before changing plan.md
- When plan.md is updated, also log the change in the "Plan Amendments" section of progress.md
- plan.md must always reflect the current agreed-upon plan — never let it go stale

### Session Workflow

Every new chat session must follow this sequence:

1. Read `plan.md` and `progress.md` before doing anything else — no exceptions
2. Check progress.md to see exactly where the build left off, including any plan amendments
3. If "What's Next" in progress.md doesn't match the task statuses, trust the task statuses and derive the next task from plan.md
4. Work on the next incomplete task from plan.md
5. Update progress.md after completing each task (not at the end of the session — after each task)
6. Before ending a session, ensure "What's Next" in progress.md is current

### progress.md Structure Rules

- Keep completed phases collapsed to a one-line summary in the overview table
- Only the active phase gets detailed task-level tracking
- If I ask for something not in the plan, log it under "Ad-hoc Changes"
- The top of progress.md must be scannable in under 10 seconds by a new session

### Do Not Deviate Without Permission

If you think something should be done differently, explain why and let me decide. Do not add features, refactor code, or change the approach on your own.

## Vapi Assistant Updates — HARD RULE

**NEVER make direct API calls to PATCH the Vapi assistant or tools.** Always use `python3.11 update_assistant.py` with the appropriate flag. This script does GET-merge-PATCH to preserve Adam's UI edits. Available commands:
- `--prompt FILE` — Update system prompt
- `--server-url URL` — Update server URL on assistant + all standalone tools
- `--show-tools` — Show detailed tool config
- `--set-tool-ids ID1,ID2,...` — Replace model.toolIds (for migrating inline→standalone)
- `--upload-file FILE` — Upload file to Vapi + attach as knowledge base (visible in Files tab)
- (no args) — Show current config summary

If you need to do something the script doesn't support, **add a new flag to the script first**, then use it. NEVER bypass with raw `requests.patch()` or curl. No exceptions.

## Server Management

- When the server needs restarting, just do it — never ask Adam to restart it. This is your job.

## Code Style

- Add comments explaining what sections do
- Use `.env` files for API keys — never put keys in code
- When errors happen: explain in plain English what went wrong and why, then fix it
- When introducing a new concept, give a one-sentence explanation
