# FocusPilot
**Pak Angels Gen-AI and Agentic AI mid-hackathon MVP**

**[Open the live FocusPilot demo](https://focuspilot-adhd.halefancy9.chatgpt.site)**

A responsive, low-distraction executive-function companion for adults who want support with task initiation, planning and recovery. Not a medical device, diagnosis or treatment, and not clinically validated.

## Run locally
Requires Node 20+; no runtime dependencies.
```sh
npm run build
npm test
npm run dev
```
Open http://localhost:3000. The browser stores tasks, task steps, preferences, timer state and tool logs in localStorage. Export or erase data in Settings. No cloud sync.

## Live generative AI
The backend exposes GET /api/status and POST /api/plan. Configure the server-side environment secret GEMINI_API_KEY and optional GEMINI_MODEL (default gemini-3.5-flash-lite). Never put keys in frontend code or Git. For local development, use an environment variable when launching Node. The UI identifies AI configuration, labels successful proposals Live Gemini, and falls back transparently when the provider is unavailable. An API key is configured as a hosted secret; live requests require provider access and quota. Mocked API tests validate the integration contract. English and Roman Urdu are supported by model prompting; local parsing is deliberately limited and requires review. Voice input uses browser speech recognition when available.
 
## Agentic loop
Observe (brain dump, energy, completion/delay) → plan (LLM or local parser, ranking by deadline/priority/energy) → review (user approval) → act (validated state tools) → monitor (timer, step status) → adapt (recalculate remaining schedule and show overflow).
 
Actual state-changing tools: create_tasks, update_task, complete_step, complete_task, delete_task, set_energy, replan_day, set_preferences, start_focus, pause_focus, resume_focus, finish_focus. The log reflects successful local tool calls, not simulated LLM reasoning. The LLM proposes structured task drafts; accepting them invokes tools locally. This is intentionally a single orchestrated workflow rather than separate LLMs for each tool.

## Demo script
1. Today → Try a sample day → Turn into tasks. Review the five illustrative tasks and save.
2. View a task's steps; mark the next step complete. Today updates its recommendation.
3. Select Low energy. Timeline uses shorter focus blocks.
4. Choose I'm stuck → select a barrier → start a two-minute session.
5. Finish session, then My plan → I'm running behind → 30 minutes. Show timeline changes, actual tool log, and work outside the time window.
6. Refresh to verify persistence. Settings allows export/erase.

## Deployment
`npm run build` creates an ESM Cloudflare Worker in dist/server/index.js with bundled frontend assets. The hosting-specific manifest is intentionally omitted; use `wrangler.example.toml` and the D1 migration for independent deployment. A Node development server is supplied for local use. For production use beyond the demo: add authenticated per-user cloud persistence, review and strengthen the API rate limits, security review, accessibility/usability validation with target users, and qualified clinical feedback before making health claims. Do not expose the configured paid API endpoint to anonymous visitors without abuse controls.

## Tests
`npm run build && npm test` tests parsing, deadlines, ranking, time constraints, energy-dependent intervals, task state changes, rescue mode, timers, HTTP routing, cross-origin protection, and mocked API schema/failure handling. No clinical outcomes have been measured.

## Visual analytics
Task status donut, real per-task step bars, weekly session chart, deadline distribution, adaptive time allocation and workflow diagram all use current state (or explain the actual workflow). Calm View hides supplementary visuals. No sample engagement metrics are invented.

## Public hackathon demo
The hosted demo uses a shared daily ceiling of 100 live generation attempts and a per-IP hourly ceiling of 15 where the host provides a client IP. Counters are stored in D1; client keys are hourly HMAC hashes, not raw IP addresses. No task texts are stored by the quota database. If the quota database or provider is unavailable, the app falls back to local planning. The local Node server uses an explicit development bypass for the hosted D1 guard; do not expose it as a public production server with an API key.

The public demo still uses browser-local task and preference storage, and only sends brain dump text to Gemini when the user generates a plan. Avoid sensitive health or personal information.
