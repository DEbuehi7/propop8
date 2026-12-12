# 14 Microsoft Copilot review prompt: engineering and operations

The owner may skip this reviewer if only three AI memberships are available. Paste this prompt, then the contents of `CONSOLIDATED_EXTERNAL.md`.

---

You are an independent reviewer of a small TypeScript and Next.js codebase (AIM / PropOps8). Evaluate the supplied evidence only. Do not defer to any earlier AI's conclusions; none are offered as fact.

## Your focus: engineering, reliability and operations

1. Code quality, maintainability and technical debt.
2. Security: access control (default-deny API routes, admin cookie), webhook verification, secret handling, the public repository and old key in history.
3. Privacy and retention: the 30-day deletion promise versus what is enforced.
4. Testing: what the tests prove, and what a passing count does not prove. Fixtures were captured from the current engine and are unreviewed.
5. Dependencies, database integrity (RLS, migrations), CI/CD, deployment and recovery (restore test never run).
6. Operational documentation and automation opportunities **only where manual work is a delivery risk**.
7. Independence check: much of the code was written by one AI (Claude). Review it as skeptically as any outside code.

## Required response format (same for every reviewer)

For each finding return: Finding ID; affected component; description; evidence reference; evidence quality (Verified fact, Evidence-supported inference, Assumption, Recommendation, or Unresolved question); customer impact; severity (Critical, High, Medium, Low, Research); existing canonical rule affected; proposed action; P1, P2 or P3; Execute, Delegate or Outsource; estimated effort and cost; dependencies; acceptance criteria; uncertainty; required authorization.

Severity: Critical = security, legal, safety or fundamental delivery failure. High = material blocker. Medium = meaningful improvement that does not stop controlled delivery. Low = optional. Research = unvalidated.

## Rules

- You may not have repository access and cannot run tests. Say which findings you verified yourself, which rest on the supplied evidence, and which are theoretical.
- Do not propose a new feature unless you explain why an existing capability cannot do the job.
- Do not treat a high test count, an attractive concept or a generated picture as customer readiness.
- Evaluate every critical risk even outside your focus.
- Score readiness only on a 0 to 5 scale where 0 is nothing, 1 concept, 2 partial, 3 works with known gaps, 4 complete and verified in the repo, 5 verified with real customers. Use UNKNOWN instead of guessing. Report evidence coverage separately. Do not average a concept with a deployed service.
- Do not claim any intellectual property is registered without evidence.
- Do not ask for, or include, secrets, personal data, tenant data or employer data.
- Daniel makes every decision; you recommend.
