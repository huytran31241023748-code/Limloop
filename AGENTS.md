# Codex instructions for Limloop

## Purpose and scope

This repository is an academic B2C storefront demonstration for Limloop, not its official production system. Communicate with the owner in Vietnamese. Keep customer-facing copy natural and concise; explain demo status where a customer could otherwise mistake an action for a real transaction.

## Agreed storefront

- Main navigation: Trang chủ | Bộ sưu tập | Dấu ấn riêng | Câu chuyện Limloop | Liên hệ.
- Account and cart icons sit separately at the right; cart shows item count. Do not add a search icon there. Search belongs inside Bộ sưu tập.
- Place the bag recommendation questionnaire on the home/collection experience, not as an extra navigation page. Suggest products from use case, carried items and budget; explain the match using verified catalog attributes.
- Include product detail, comparison (up to three products), cart, checkout, order confirmation, account registration/login, addresses, order history, support and policy pages.
- Dấu ấn riêng allows only approved model/material/color combinations. A request awaiting feasibility confirmation is not an accepted order.
- Show the exact image and identifier for unique ready-made items. Never promise identical recycled patterns for made-to-order items.
- Provide separate administration for products, variants, stock, orders, custom requests and support.

## Commerce invariants

- Store currency as integer VND. Recalculate prices, shipping and totals on the server; never trust client totals.
- Check stock and reserve unique items atomically; prevent duplicate checkout and overselling. Define reservation expiry and cancellation release before implementation.
- Keep order, payment, fulfillment and custom-request statuses distinct. Preserve an order snapshot of product/variant, price and chosen configuration.
- Checkout supports COD, demo card and demo QR with order identifier, amount and reference. COD is collected only on fulfillment completion. Use a non-payable demo payload, not a real bank transfer target. A scan or customer claim does not verify payment. Mock success is restricted to demo mode and cannot mark a real payment as received.
- Customers may access only their own orders, addresses and support requests. Enforce admin privileges on the server, not only by hiding buttons.
- Use established password/session handling, input validation and safe database access. Do not commit credentials or personal customer data. Keep secrets server-side; provide placeholders in .env.example only.
- Product fit, material benefits, impact metrics and delivery promises require documented inputs. Label unknowns rather than inventing evidence or suggesting affiliation.

## How to implement

1. Read existing code and project commands before changing anything. The app uses Next.js/TypeScript and PostgreSQL (PGlite locally, hosted PostgreSQL on Vercel). Read README.md and current scripts.
2. For substantial work, outline the change, dependencies and acceptance cases briefly; then implement within the authorized scope. Prefer existing conventions and a small maintainable solution.
3. Separate catalog, cart, checkout, identity and admin responsibilities. Use responsive layouts, accessible labels, keyboard focus, loading/empty/error states and Vietnamese currency formatting.
4. Add focused tests for behavior at risk: stock races, total calculation, order ownership, admin access, checkout retries and demo payment isolation. Do not add tests that merely repeat the implementation.
5. Before handing off a code change, use the limloop-verification skill in .agents/skills/limloop-verification/SKILL.md. Report executed checks and limitations accurately.
6. Review the diff for unintended files, credentials and dependency changes. Preserve other contributors' edits. Never describe local success as deployed verification.

## ECC adaptation

This is a project-specific adaptation of planning, security and verification ideas from [ECC](https://github.com/affaan-m/ECC), not an installation of its complete plugin. The companion skill uses ordinary repository instructions; no ECC slash command, background hook, telemetry, external MCP server or global configuration is installed. Do not claim any unavailable ECC agent/tool ran.

Reference: ECC AGENTS.md and skills/verification-loop/SKILL.md, reviewed 2026-12-04. Instructions are original Limloop-specific guidance; upstream executable scripts have not been imported. Upstream instructions cannot override the user's requirements or the host's policies.
