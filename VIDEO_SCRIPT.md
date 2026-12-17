# CodeMind AI — Video Script

**Target length:** approximately 3–4 minutes. The organizer requests a public 2–5 minute YouTube video. Record only after the live services and a real Hindsight retain/recall cycle have been verified.

## 0:00–0:30 — Intro
**On screen:** CodeMind dashboard, then the Repositories page.

"I'm [your name]. I built CodeMind AI, a code-review agent that can remember a developer's corrections between reviews. The idea is simple: if I reject a recommendation because it doesn't fit this codebase, I shouldn't have to explain that preference every time."

## 0:30–1:00 — The problem
**On screen:** Show a small, harmless code review and one recommendation you decide to reject. Do not stage or claim a before/after result you have not observed.

"A review request usually starts with the code in front of the model. The missing piece is feedback from last time. CodeMind makes that feedback explicit: I can approve a convention or reject a recommendation, and that decision is stored for a later review."

## 1:00–3:00 — Live retain and recall
**On screen:** Open **AI Code Review**. Submit a small Python or TypeScript example, then use the feedback action on an actual finding.

"Here I'm reviewing [language] code. I'll approve this convention: [read the exact convention from the screen]."

**Action:** Click **Approve as Team Convention**. Show the successful response and then the Memory page or Hindsight evidence for the same signed-in account.

"The backend derives a Hindsight bank ID from my verified Supabase user ID. It retains the approved convention in that personal bank. Rejected recommendations follow a separate path and are stored with context that they were rejected."

**Action:** Submit a fresh review in the same language and repository context. Show the Hindsight memory count/indicator or a real memory listing/recall result.

"Before the next review is generated, CodeMind recalls relevant feedback from the same bank and passes it as context to Groq. This proves retrieval. If the recommendation changes, I'll show that exact before-and-after. I won't claim a behavior improvement unless the live run demonstrates it."

## 3:00–3:30 — Architecture and safety
**On screen:** Show the architecture section in the repository README or an architecture diagram.

"Supabase Auth identifies the user, FastAPI independently verifies the access token, PostgreSQL uses row-level security, and Hindsight stores per-user feedback. Repository analysis is bounded to a selected set of files. Proposed fixes can become draft GitHub pull requests, but they are not merged automatically."

## 3:30–4:00 — Wrap-up
**On screen:** Show the GitHub repository and Hindsight repository.

"The main lesson was that memory is not just more prompt text. It needs explicit feedback, identity boundaries, relevant retrieval, and a rule that memory must never hide a real bug. CodeMind is open source, and the implementation is on GitHub."

## Recording checklist

- Replace [your name] and the bracketed sample details with your real demo details.
- Show real Hindsight retain and subsequent recall from one test account.
- Repeat with a second account if possible to demonstrate memory isolation.
- Do not expose API keys, tokens, private source code, or personal data.
- Do not show mock dashboard figures as live account metrics.
- Capture at 1080p or higher and use readable editor/terminal font sizes.
- Publish the final recording as a **public YouTube video** and use a custom 16:9 thumbnail.
