# Indic Mind

Indic Mind is a local-first philosophical intelligence platform for comparing ideas, evidence and assumptions. The first vertical slice is intentionally small: a question ledger, source-labelled perspectives, a privacy-forward reflection prompt and a static knowledge pack.

## Local development

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm build
python -m pipeline.indicmind.cli validate
```

The site requires no AI API key, database, analytics or always-on server.

Reflection storage is opt-in and browser-local. It is best-effort storage: users can clear it, private browsing may discard it, and it is not protection against device compromise or malicious scripts.

## Reference patterns

Viśvarūpa was inspected as an engineering reference. Indic Mind adopts the ideas of versioned knowledge packs, explicit provenance, compile-time preparation, static deployment and validation gates. It does not copy Viśvarūpa’s interface, branding or product experience. See `docs/REFERENCE.md` for the licensing boundary.
