# Aegis AI — Agent Governance, Security & FinOps

A runnable, local reference prototype for pre-execution governance of enterprise agent tool requests. **Synthetic sandbox, not a production security product.**

## Quick start

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m unittest discover -s tests -v
uvicorn app:app --host 127.0.0.1 --port 8000
```
Open http://localhost:8000. API docs: http://localhost:8000/docs.

## Architecture

Browser → FastAPI request validation → identity/tool policy → data boundary policy → integer microdollar budget + recursion limit → approval or simulated tool execution → decision audit. The in-process lock serializes budget checks and charges; approvals are one-time and re-evaluate the current budget. The dashboard exposes scenario replay and audit export.

## Five-minute demo
1. Run routine customer support; show allowed action and simulated charge.
2. Run cross-agent privilege violation and sensitive export; show denial and zero simulated charge.
3. Run untrusted document instruction; explain that the trust flag is synthetic, not a detector.
4. Run payment approval; approve once and show execution. Explain production approver authentication is not implemented.
5. Run expensive query and runaway loop; show budget and recursion denial. Repeat an allowed warehouse query until budget is exhausted.
6. Run independent benchmark and export audit. Explain that expected decisions are hand-authored fixtures, not independent real-world accuracy measurements.

## Threat model and limits
All data, identities, tool execution, prices, trust flags and approvals are simulated. Caller-supplied agent ID and untrusted flag are not authoritative in production. The app has no auth, tenant isolation, durable persistence, real Gemini/MCP calls, prompt injection detector, actual billing integration or real external tool access. The lock only protects one process. Restart clears state. Do not expose to the public internet. No claims about actual attack prevention or savings follow from these tests.

## Google Cloud extension roadmap
- Bind verified workload identities to registered agents; authenticated approvers, policy versions and resource-level authorization.
- Wrap ADK tool calls in an enforcement adapter; use authenticated MCP endpoints with allowlisted tools. Model Armor inspection results are signals, not authorization.
- Reserve worst-case model/tool spend in a transactional shared ledger before calls; reconcile actual token usage and charges after calls; handle retries and idempotency. BigQuery dry-run estimates and maximum bytes billed for query tools; billing export for retrospective reconciliation. Budget alerts alone are not hard caps.
- Store decisions and approval history in durable audit storage; isolate tenants and use least-privilege service accounts. Deploy privately on Cloud Run before considering a constrained public demo.
- Use Gemini to summarize sanitized audit evidence and propose policy changes, never to grant permissions. Add a policy replay/digital twin on recorded workloads, evaluate false positives and cost/latency overhead on held-out scenarios.

## Publish
Review source and tests; then run `git init -b main`, `git add .`, `git commit -m "Initial agent control plane prototype"`, and `gh repo create aegis-control-plane --public --source=. --remote=origin --push` using your authenticated GitHub CLI. Do not commit credentials or real customer data.

## Version 2: public static demo

The `docs/` directory is a standalone browser-only simulation, distinct from the private Python reference backend. It includes policy replay, agent wallets with simulated reservation and settlement, direct permission exposure comparison, model-routing simulation and reproducible policy fixtures. No cloud credentials, external requests, paid APIs or server are needed. Prices and usage are fictional; the static app is not an authoritative enforcement boundary.

Preview: `python3 -m http.server 8080 --directory docs` then visit http://localhost:8080. Run `node --test tests-js/engine.test.cjs` (22 tests) and `python -m unittest discover -s tests -v` (7 tests).

### Publish the static demo for free
After pushing the repository, open GitHub Settings → Pages → Build and deployment → Deploy from a branch → main → /docs → Save. Do not deploy the unauthenticated Python backend. The expected URL for repository owner vanigundu18 is https://vanigundu18.github.io/aegis-control-plane/; verify it in a signed-out browser before sharing. Alternatively, use Firebase Hosting on Spark with the included firebase.json (`firebase login`, `firebase use --add`, `firebase deploy --only hosting`). Quotas apply. Do not enable paid services.

## Version 3 — evidence-driven reviewer lab

Open **06 Evidence & FinOps** on the public site. The module adds five curated NVD references, abstract policy fixtures run through the existing engine, and a token-priced budget stress test with JSON evidence export. No external requests or credentials are needed. Public references are a snapshot reviewed December 14, 2026, not a live feed.

- Pricing: https://cloud.google.com/model-garden/pricing — Gemini 4 standard global uncached text rates, snapshot December 14, 2026; per million input/output tokens: Hydrogen $1.50/$7.50, Neon $3/$15, Carbon and Argon $4/$20. Demo caps input and output counts at 200k each; this is not a provider context limit. Output includes reasoning. Other charges excluded.
- Risk taxonomy: https://genai.owasp.org/top-10-for-agentic-applications-2026/ and https://genai.owasp.org/llm2026/llm062026-unbounded-consumption/ . Labels in the application are informal analyst mappings, not certification.
- NVD records: https://nvd.nist.gov/vuln/detail/CVE-2026-30856 ; https://nvd.nist.gov/vuln/detail/CVE-2025-71427 ; https://nvd.nist.gov/vuln/detail/CVE-2025-9611 ; https://nvd.nist.gov/vuln/detail/CVE-2026-76286 ; https://nvd.nist.gov/vuln/detail/CVE-2025-66336 . No exploit payloads are executed. The last case uses the candidate policy rather than baseline; production needs query validation independently of authorization.

### Reproduce reviewer results

Run `node --test tests-js/*.cjs` (35 tests), `python -m unittest discover -s tests -v` (7 tests). Default stress workload: 1,000 hypothetical workflows, three calls each, 4,000 input and 1,000 output tokens per call. Carbon demand $108; Neon demand $81; a $5 wallet admits 61 workflows at $4.941 projected cost. Routing-only difference $27, blocked demand $76.059; denied work is not cost optimization and equivalent model quality is not established. Integer microdollars round up each call. Workflows are admitted atomically in the arithmetic simulation, not executed. Adjust the maximum calls to two to see all three-call workflows rejected. Export the report for review.

### Reviewer walkthrough
1. Runtime lab: legitimate lookup, unauthorized access, approval and wallet denial.
2. Digital twin: review newly denied legitimate workflows, not just cost reduction.
3. Evidence & FinOps: open an NVD citation, explain abstract mitigation and its limits, change budget and execution limits, export JSON.
4. Evaluation: run original policy fixtures. The new nine tests are separately reproducible in Node. All test counts are regression coverage, not real-world accuracy.

The static UI is not a security enforcement boundary; no live LLM or cloud billing data is ingested. The Python reference implementation remains local-only. Production integration would require server-side identity binding, actual usage reconciliation, authenticated approval, durable atomic reservations and model quality evaluation. No claim of customer savings, exploit prevention or compliance is made.

## Gemini 4 routing policy (v4)
The evidence lab models Carbon/Argon → Neon and Neon → Hydrogen as hypothetical cost alternatives, not validated quality-equivalent routes. No inference is performed. Model selection guidance: https://docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model . Rates exclude caching, priority, regional uplifts and other charges.

## Orchestrator Studio (v5)
Dependency-aware synthetic enterprise workflow, shared wallet reservation, policy gates, deterministic evidence report and export. See [architecture and demo guide](ORCHESTRATION.md). No live Antigravity, Gemini agent, ADK or Agent Platform integration is claimed for this module.

## V5.1 — Reviewer workspace

The public runtime lab opens with 20 fictional activity records from Northwind Services. Every record is replayed through the deterministic runtime engine, so the dashboard counts, decisions and wallet balances reconcile with the audit ledger. The last action is a pending simulated payment approval. Use **Approve pending action**, **Reset session**, or **Reload mock activity** to explore. All timestamps, identities and records are fictional; there is no live telemetry or real billing. The seven modules from v5 remain available. Run `node --test tests-js/*.cjs` and `python3 -m unittest discover -s tests -v` to reproduce tests.
