---
name: limloop-verification
description: Verify Limloop code changes before handoff, especially cart, stock, accounts, custom orders and demo QR checkout.
---

# Limloop verification

Use after meaningful code changes and before proposing integration. This project-specific workflow adapts the verification concept from [ECC](https://github.com/affaan-m/ECC/blob/main/skills/verification-loop/SKILL.md); it does not require ECC commands or scripts.

1. Inspect the actual package manifest and documented commands. Run only applicable build, type, lint and test checks. Record missing tooling as unavailable, not passed; do not invent a stack or install a large toolchain for documentation-only changes.
2. For changed commerce behavior, exercise invalid quantities, insufficient stock, simultaneous requests for one unique item, repeated submission, stale prices and cancellation/expiry release. Confirm server totals and stable order snapshots.
3. For identity changes, verify customer isolation and denied admin access. Check input handling, session protection and absence of sensitive values in browser bundles or logs.
4. For checkout, verify the QR cannot initiate a real transfer, mock success is demo-only and payment state is separate from fulfillment. Verify custom requests require confirmation before becoming accepted orders.
5. Inspect mobile and desktop navigation, labels, keyboard use, cart badge and empty/error states. Confirm agreed menu and material restrictions remain intact.
6. Review the final diff and dependency changes. Distinguish local checks from deployed testing; keep untested integrations explicit.

Report in Vietnamese: changes; checks actually executed with results; checks not run and reason; remaining limitations. For this initial instruction-only setup, application checks are not applicable because no application exists yet. Do not claim security certification or guaranteed correctness.
