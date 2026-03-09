# Demo Story: Carebridge Health Systems × Vapi

## The Fictional Customer

**Carebridge Health Systems**
- National multi-specialty health system
- 150+ hospitals, 1,800+ outpatient clinics across 22 states
- $45B annual revenue
- 280,000 employees, including ~8,000 front-desk staff and scheduling coordinators
- 40 million patient encounters per year
- 12 regional call centers (350+ agents) for centralized scheduling

**Your audience:**
- VP of Operations — owns the scheduling function, measured on patient satisfaction, cost efficiency, and call answer rates
- Technical Lead — evaluates architecture, security, integration feasibility, and maintenance burden

**You are:** A Solutions Engineer at Vapi, delivering a live demo in a customer-facing meeting.

---

## PRESENTATION FLOW (25-30 minutes)

---

### 1. OPENING — The Problem (2 minutes)

**Talk track:**

> "Thank you both for your time today. Before I show you anything, I want to make sure I understand the problem.

> Carebridge handles 40 million patient encounters a year across 1,800 clinics. Your 12 call centers and 8,000 front-desk staff are fielding 120,000 inbound scheduling calls per day. You're missing 25 to 30 percent of them. Every missed call is a patient who either doesn't get care — or goes to a competitor.

> And the ones who do get through? Average hold time is 4 minutes 30 seconds. Patient satisfaction scores on scheduling are at 62% and trending down. You've told us you need to fix this — but you can't hire another 2,000 coordinators.

> Today I'm going to show you — live — how Vapi solves this. And then I'll walk you through the roadmap that took a $1.7 billion company from appointment scheduling to 80% AI-powered operations across 5 countries."

**Key stats to reference:**
- 120,000 inbound scheduling calls/day
- 25-30% missed/abandoned
- 4.5 minute average hold time
- 62% patient satisfaction on scheduling
- $250 average revenue per appointment
- ~$2B/year in lost revenue from missed calls

---

### 2. SOLUTION OVERVIEW — How Vapi Works (3 minutes)

**Talk track:**

> "Let me explain what's happening under the hood — because this isn't a chatbot reading a script.

> Vapi is an orchestration platform built on three core modules."

**Draw or show this diagram:**

```
Patient calls → Vapi Phone Number →
  Audio streamed → Deepgram (Speech-to-Text) →
    Text → GPT-4o / Claude (LLM — the "brain") →
      Response → ElevenLabs (Text-to-Speech) →
        Natural voice streamed back to patient

Total latency: under 500 milliseconds, voice-to-voice
```

> "Each of these modules is swappable. If you want to use a different speech provider, a different LLM, even your own self-hosted model — you can. Nothing is locked in.

> The AI assistant has access to tools — it can check your calendar in real time, book appointments, look up patient history, send SMS confirmations — all mid-conversation, without transferring to a human.

> And it handles unlimited concurrent calls. Whether 5 patients call at once or 500, every single one gets answered instantly. Zero hold time. 24/7/365."

**Key points to hit:**
- 3-module architecture (STT → LLM → TTS) — all swappable
- Sub-500ms voice-to-voice latency — feels like talking to a human
- Tool calling mid-conversation (calendar, CRM, SMS)
- Unlimited concurrency — no capacity ceiling
- 100+ languages supported

---

### 3. LIVE DEMO (10-12 minutes)

**Setup:** Have the Vapi dashboard open on screen. Have a second device (phone or web) ready to make the call.

**Narrate as you go — don't just let it play. You are the guide.**

---

#### Demo Call #1: New Patient Scheduling a Routine Check-up (4 min)

**Before calling, say:**
> "Let me show you what your patients will experience. I'm going to call the Vapi number as a patient looking to schedule a routine check-up."

**Call flow:**
1. AI greets: "Thank you for calling Carebridge Health Systems. This is Emma, your scheduling assistant. How can I help you today?"
2. Caller: "Hi, I'd like to schedule a check-up."
3. AI looks up caller by phone number (tool: `lookupCaller`)
4. AI asks for preferred date
5. AI checks real-time availability (tool: `checkAvailability`)
6. AI offers 2-3 available slots
7. Caller picks one
8. AI books the appointment (tool: `bookAppointment`)
9. AI sends SMS confirmation (Twilio)
10. AI confirms and ends call

**While it's happening, narrate:**
- "Notice the response time — under half a second. Your patients won't feel like they're talking to a bot."
- "Right now it's checking real-time availability against your calendar system — no human intervention."
- "And there's the SMS confirmation, sent automatically."
- Point to the Vapi dashboard: "You can see the live transcript right here. Your ops team can monitor calls in real time."

---

#### Demo Call #2: Rescheduling an Existing Appointment (3 min)

**Before calling, say:**
> "Now let's say this patient needs to reschedule. Watch how it handles that."

**Call flow:**
1. AI greets
2. Caller: "I need to reschedule my appointment."
3. AI looks up caller, finds existing appointment
4. AI confirms which appointment: "I see you have a routine check-up on Thursday at 10 AM. Would you like to reschedule that?"
5. Caller confirms, gives new preferred date
6. AI checks availability, offers new slots
7. AI reschedules (tool: `rescheduleAppointment`)
8. SMS confirmation sent with updated time

**Narrate:**
- "It remembered the caller from the previous call — recognized by phone number."
- "The calendar is updated in real time. No double-bookings, no manual entry."

---

#### Demo Call #3: Edge Case — Showing Escalation (2 min)

**Before calling, say:**
> "Here's the question every ops leader asks: what happens when the AI can't handle something? Let me show you."

**Call flow:**
1. Caller asks something out of scope or expresses frustration
2. AI recognizes it can't resolve the issue
3. AI: "I want to make sure you get the help you need. Let me transfer you to one of our scheduling coordinators who can assist you directly."
4. (In production: transfer node routes to human with full context)

**Narrate:**
> "The AI doesn't guess or make things up. When it hits something outside its scope, it escalates — seamlessly, with full conversation context passed to your team. This is augmentation, not replacement. The AI handles the routine 80%, your team handles the complex 20%."

---

#### Show the Backend (2 min)

After the calls, show on screen:
- **Vapi Dashboard:** Call logs, transcripts, analytics
- **Google Calendar:** Appointments created/updated automatically
- **Supabase (or database):** Call records, appointment records, messages
- **Real-time monitoring:** "Your ops team can listen to live calls, review transcripts, and intervene if needed."

---

### 4. HIPAA & ENTERPRISE SECURITY (3 minutes)

**Talk track:**

> "I know your first question is compliance. Let me address that head-on.

> Vapi is SOC 2 Type II certified. For healthcare specifically, we are HIPAA compliant with signed Business Associate Agreements across the entire provider stack — that includes OpenAI, Deepgram, ElevenLabs, Google, Azure, and Anthropic.

> We offer a zero-retention add-on where no patient data persists after the call session ends. Encrypted at rest, encrypted in transit.

> For your team's access, we support SSO through Okta, Azure AD, SAML, and OIDC. Role-based access control so your clinic managers see their data, your ops team sees the aggregate. And we offer enterprise SLAs — 99.99% uptime on the HIPAA plan.

> This wasn't bolted on. It was built for exactly your use case."

**Key points:**
- SOC 2 Type II certified
- HIPAA compliant — BAAs with all providers
- Zero-retention add-on ($1,000/mo) with 99.99% uptime SLA
- SSO (Okta, Azure AD, SAML, OIDC)
- RBAC
- Encryption at rest and in transit
- Security portal: security.vapi.ai

---

### 5. PHASE 1 ROI (3 minutes)

**Talk track:**

> "Let's talk about the numbers — because this isn't a cost center. This is revenue recovery.

> You're missing 30% of 120,000 daily calls. That's 32,000 patients per day who don't get through. At an average appointment value of $250, that's $8 million per day in potential lost revenue.

> Now, not every missed call converts. But even recovering 10% of those missed calls — that's $200 million per year back in your revenue line.

> On the cost side, your 8,000 scheduling coordinators at an average fully-loaded cost of $55,000 each — that's $436 million per year. Phase 1 won't replace them overnight, but over 18 months, as the AI handles the routine scheduling, you can reduce that footprint by 40-60%. That's $175 to $260 million in savings.

> Phase 1 — deploying across your first 50 clinics — takes 2 to 4 weeks. The pilot costs a fraction of a single coordinator's salary."

**ROI Summary Table (show on slide):**

| Metric | Current State | With Vapi (Phase 1) |
|---|---|---|
| Missed calls/day | ~32,000 | <2,400 |
| Hold time | 4.5 min avg | 0 seconds |
| Revenue recovered (annual) | — | $200M+ (conservative) |
| Scheduling staff cost | $436M/year | $175-260M/year (40-60% reduction over 18 mo) |
| Patient satisfaction (scheduling) | 62% | 90%+ |
| Deployment time (50-clinic pilot) | — | 2-4 weeks |

---

### 6. THE EXPAND VISION — Land and Expand (3 minutes)

**Talk track:**

> "What I just showed you is Phase 1 — the low-hanging fruit. Inbound scheduling. But once the platform is running and you've proven the ROI, here's what comes next.

> Phase 2: Outbound appointment reminders. No-shows cost the US healthcare system $150 billion per year. A 5% reduction in your no-show rate pays for the entire Vapi deployment.

> Phase 3: Post-visit follow-up calls. Automated check-ins after procedures. This directly impacts your CMS star ratings and readmission penalties.

> Phase 4: Prescription refill requests. Patients call in, the AI handles it, your clinical staff never gets pulled off patient care.

> Phase 5: Insurance verification and pre-authorization. Today that's days of phone tag between your team and payers. Vapi can automate those outbound calls.

> Phase 6: Patient intake and registration. Collect demographics, insurance info, medical history — before the patient ever walks in the door.

> Phase 7: Multi-language support. Vapi handles over 100 languages. Serve your diverse patient population without hiring bilingual staff at every site.

> Phase 8: Referral coordination across your network. A primary care clinic schedules a specialist visit at another Carebridge facility — automatically.

> Phase 9: Full call center transformation."

**Reference the real case study:**

> "This isn't hypothetical. We did this for a $1.7 billion company in Latin America. They started exactly where you are — appointment scheduling and customer inquiry calls. Eighteen months later, 80% of their customer interactions run through Vapi AI agents across 5 countries. They cut their call center footprint by 50% and saw 200% revenue growth. Their call center employees didn't lose their jobs — they became AI experience builders. That's the playbook we're proposing for Carebridge."

**Expansion Roadmap Table (show on slide):**

| Phase | Use Case | Type | Business Value |
|---|---|---|---|
| **1 (NOW)** | Inbound appointment scheduling | Inbound | Revenue recovery, cost reduction, patient satisfaction |
| **2** | Appointment reminders & no-show reduction | Outbound | No-show reduction (industry: $150B/year problem) |
| **3** | Post-visit follow-up calls | Outbound | CMS star ratings, readmission reduction |
| **4** | Prescription refill requests | Inbound | Staff time savings, patient convenience |
| **5** | Insurance verification & pre-auth | Outbound | Revenue cycle acceleration |
| **6** | Patient intake & registration | Inbound | Pre-visit data collection, reduced check-in time |
| **7** | Multi-language support (100+ languages) | Both | Serve diverse populations without bilingual hiring |
| **8** | Referral coordination across network | Both | Reduce patient leakage, keep referrals in-network |
| **9** | Full call center transformation | Both | 50% footprint reduction, staff become AI builders |

**Deal size progression:**

| Scope | Estimated ARR |
|---|---|
| Phase 1 pilot (50 clinics) | $200K-$400K |
| Phase 1 full rollout (1,800 clinics + 12 call centers) | $2M-$5M |
| Full platform (Phases 1-9) | $8M-$15M |

---

### 7. CLOSE — Next Steps (2 minutes)

**Talk track:**

> "So here's what I'm proposing.

> We start with a 50-clinic pilot. Your highest-volume clinics — the ones where missed calls hurt the most. We deploy in 2 to 4 weeks. My forward-deployed engineering team works alongside your technical team through the entire implementation.

> We integrate with your existing calendar system, your EHR, your phone infrastructure — SIP trunking means your patients dial the same numbers they always have.

> In 30 days, you'll have hard data: calls answered, appointments booked, revenue recovered, patient satisfaction scores. From there, we roll out to all 1,800 clinics and begin Phase 2.

> You told us you're missing 30% of calls, your patients are waiting on hold, and you can't hire your way out of this. What I just showed you handles 80% of your scheduling calls, 24/7, at zero hold time, starting in weeks.

> What questions do you have?"

---

## ANTICIPATED QUESTIONS & ANSWERS

### From the VP of Operations

**Q: "How reliable is this? We can't have patients unable to reach us."**
> "Vapi guarantees 99.99% uptime on the HIPAA enterprise plan. The platform runs on redundant infrastructure. If anything does go wrong, voicemail detection captures the message and your team follows up. You can also enable real-time monitoring — your supervisors can listen to live calls and intervene instantly."

**Q: "What happens when the AI gets something wrong?"**
> "Two safeguards. First, the AI is designed to escalate — not guess. If it's uncertain, it transfers to a human with full context. Second, you have complete oversight: call recordings, transcripts, and analytics in the dashboard. Your team reviews and tunes the system over time. It gets smarter, not riskier."

**Q: "Our staff will think they're being replaced."**
> "This is augmentation, not replacement. Your coordinators spend 80% of their day on routine scheduling — calls they could do in their sleep. The AI handles that. Your team gets freed up for the work that actually needs a human: complex cases, patient concerns, relationship building. In the automotive case study I mentioned, call center employees transitioned into AI experience builders — higher-value roles."

**Q: "How long until we see ROI?"**
> "The 50-clinic pilot deploys in 2-4 weeks. You'll have hard data within 30 days — calls answered, appointments booked, missed call rate, patient satisfaction. Most customers see positive ROI within the first month."

**Q: "Can we keep our existing phone numbers?"**
> "Yes. Vapi supports SIP trunking, so your existing numbers route to Vapi. Your patients dial the same number they always have. No disruption."

**Q: "What about after-hours calls?"**
> "That's one of the biggest wins. The AI answers 24/7. A patient calling at 10 PM to schedule a morning appointment gets the same experience as calling at 2 PM. No voicemail, no callback needed. You'll capture calls you've never been able to capture before."

**Q: "What's the cost?"**
> "The 50-clinic pilot runs $200-400K annually. To put that in context, that's less than the cost of 5 scheduling coordinators — and it handles unlimited concurrent calls across 50 locations, 24/7. Full rollout to 1,800 clinics scales to $2-5M ARR, but by that point you're saving $175-260M in staff costs and recovering $200M+ in missed-call revenue."

---

### From the Technical Lead

**Q: "How does this integrate with our EHR / Epic / Cerner?"**
> "Vapi's tool-calling system can hit any API mid-conversation. If your EHR exposes scheduling APIs — which Epic and Cerner both do — the AI calls those directly. For the demo today I used Google Calendar as the backend, but in production we wire it into your existing systems. We've also done webhook-based integrations where Vapi events flow into your middleware layer."

**Q: "What's your API architecture?"**
> "REST API for configuration and management. WebSockets for real-time audio streaming during calls. Server URLs — essentially webhooks — for event-driven integrations. Everything you see in the dashboard is available programmatically. API-first design."

**Q: "Can we use our own LLM or a fine-tuned model?"**
> "Yes. Vapi supports any OpenAI-compatible endpoint, including self-hosted models. You can also bring your own API keys for any provider — maintain full control over cost and data flow. If you want to fine-tune a model on your scheduling patterns, you can plug it right in."

**Q: "How do you handle concurrent calls at scale?"**
> "Enterprise plans support unlimited concurrency. Vapi scales horizontally — no capacity planning on your end. During peak Monday morning call volume, whether you have 50 or 5,000 simultaneous calls, the platform handles it. The automotive customer I referenced runs 450+ concurrent calls across 5 countries."

**Q: "What about latency? Will patients notice it's AI?"**
> "Voice-to-voice latency is under 500 milliseconds. We achieve this through streaming between each pipeline stage — we don't wait for full transcription before starting LLM processing, and we don't wait for full LLM output before starting speech synthesis. It feels like a natural phone conversation with a very slight delay — comparable to a cell connection."

**Q: "How do webhooks work for our systems?"**
> "You configure a Server URL. Vapi POSTs events to your endpoint in real time: call-started, transcript-update, tool-call, call-ended. You use those to update your EHR, trigger follow-up workflows, feed your analytics pipeline. We also integrate with Zapier, Make, and n8n for no-code webhook processing if your team prefers that."

**Q: "What about accents, background noise, elderly patients speaking slowly?"**
> "The STT provider — Deepgram Nova 2 by default — is trained on diverse speech patterns including accents, background noise, and slower speech. Vapi also handles barge-in natively — if a patient interrupts the AI, it stops speaking and processes the new input. Sensitivity is tunable per deployment."

**Q: "Can we test changes before they go live?"**
> "Yes. Vapi supports web-based test calls from the dashboard — no phone line needed. You can also use the CLI for real-time event monitoring during development. For enterprise, we recommend a staging environment with a separate Vapi org before promoting changes to production."

**Q: "What's the data retention policy? We have strict requirements."**
> "Configurable. Default retention follows your plan terms. Enterprise plans offer custom retention windows. The HIPAA zero-retention add-on means no patient data persists after the session ends. You control what gets stored, where, and for how long. All data encrypted at rest and in transit."

**Q: "What happens if Vapi goes down?"**
> "99.99% uptime SLA on the enterprise HIPAA plan. In the unlikely event of an outage, calls can fail over to your existing phone system via SIP trunking configuration. Voicemail detection captures any calls that don't connect. We also provide real-time status monitoring."

---

## ONE-PAGE CHEAT SHEET (For Quick Reference During Demo)

**Company:** Carebridge Health Systems — 150+ hospitals, 1,800 clinics, 22 states, $45B revenue
**Problem:** Missing 30% of 120,000 daily scheduling calls. $2B/year in lost revenue. Can't hire fast enough.
**Solution:** Vapi AI voice agent for inbound appointment scheduling
**Demo:** Live call → book appointment → reschedule → show escalation → show backend
**HIPAA:** SOC 2 Type II, HIPAA BAA (all providers), zero-retention option, SSO, RBAC
**ROI:** $200M+ recovered revenue, $175-260M staff savings, 90%+ patient satisfaction
**Phase 1:** 50-clinic pilot, 2-4 weeks, $200-400K ARR
**Full deal:** $8-15M ARR across Phases 1-9
**Case study reference:** $1.7B automotive company — started with scheduling, now 80% AI-powered, 50% call center reduction, 200% revenue growth
**Close:** "Start with 50 clinics. Prove ROI in 30 days. Roll out to 1,800."
