# Governed orchestration reference lab

## Customer problem
A fictional enterprise needs to investigate a customer escalation across support, finance and security records without exceeding its spending allowance or leaking restricted information. All records and identities are synthetic. The report is deterministic, not LLM generated.

## Design
The DAG planner delegates independent support and finance tasks; security depends on support; review depends on finance and security; external sharing depends on review. The scheduler admits ready siblings as a batch, reserving each cost against one parent wallet before settling any sibling. Costs use the existing Gemini 4 rate snapshot in `docs/evidence.js` (not actual charges). Synthetic actual usage is 80% of reservation, rounded down to microdollars; unused reservation is released. Denial propagates to dependent tasks. Approval is a simulated boolean, not authenticated authorization. Browser-side state is not a security boundary.

## Google Cloud mapping (proposed, not connected)
Antigravity Orchestrator: plan, implement, review and test the software. Gemini Enterprise and Gemini agent: employee-facing objective and discovery. ADK: custom business task orchestration. Agent Platform: deployment and native identity, registry, gateway, content inspection and token controls where supported. Aegis: offline policy replay, projected dollar budgets and evidence reports, complementary to native controls. This lab does not emulate Google's internal orchestrator or claim native product compatibility.

Production requires authenticated principals, server-side policy enforcement, transactional durable reservations, idempotency, timeout/retry reconciliation, signed approval bound to action and identity, actual provider usage and quality evaluations. The mock settlement is not a hard cap on external cloud charges.

## Five-minute demo
1. Open Orchestrator Studio; execute normal workflow with $0.15 or higher. Inspect source records and generated report; external release awaits approval.
2. Select injection and approval; rerun to show denial despite approval.
3. Select cross-access; inspect permission denial and dependency skips.
4. Select normal and lower wallet to $0.02; show shared budget denial.
5. Raise wallet to $1 and compare hybrid and Carbon-only with identical completion; export JSON for review. No quality equivalence has been measured.

## Reproduce
`node --test tests-js/*.cjs` and `python3 -m unittest discover -s tests -v`. Serve `docs` with `python3 -m http.server 8000 --directory docs`. GitHub Pages deploys from main /docs; no credentials or inference calls. Pricing reference: https://cloud.google.com/model-garden/pricing (inherited snapshot, verify before financial decisions).
