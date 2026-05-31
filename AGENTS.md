# AGENTS Rules

## Product Rules
- Build MVP-first.
- Keep architecture clean and production-minded.
- No auth.
- No payments.
- No overengineering.
- No persistence unless local-only and clearly scoped.

## Delivery Rules
- Keep polished demo flow as top priority.
- Favor deterministic fallback behavior over fragile runtime coupling.
- Preserve strict response contracts between frontend and backend.

## Verification Rules
- Always run backend tests before completion.
- Always run frontend build before completion.
- Report test/build outcomes in the final update.
