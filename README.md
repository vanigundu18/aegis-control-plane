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
