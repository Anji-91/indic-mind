# Indic Mind

The homepage opens the Daily Dilemma at /dilemma/. Each day brings a different question, a new fact, a case for the alternative choice and an Indian philosophical perspective. Save rounds to /profile/ on this browser. Optional votes, friend links at /challenge/ and moderated follow-ups at /stories/ use the community API.

Three learning paths at /learn/ offer 15 self-paced lessons on decisions under uncertainty, human behavior and strategy. Each includes a worked case, a check with feedback, a notebook prompt and references. Five lessons include interactive models. The final practice case combines demand forecasting, group judgment and incentive design. Examples and figures are illustrative.

Edit lessons in `src/data/curriculum.ts` and calculations in `src/lib/experiments.ts`. Run `npm run test:readings` to check the course and examples. Lesson marks are local to this browser and can be reset at /learn/ independently of philosophy readings and notebook entries.

Explore 50 philosopher profiles, 100 comparisons across five paths at /paths/, 365 distinct readings at /daily/ and a free seven-day workbook at /workbook/. The original question ledger is at /questions/.

Indic Mind is a local-first philosophical intelligence platform for comparing ideas, evidence and assumptions. Bring a personal dilemma to the Council, compare locally retrieved passages, and record a next step in a private notebook. The original three-question ledger, source library, graph and comparative readings remain available. See [the product assessment and pilot](docs/PRODUCT.md) for the proposed audience and pricing experiment.

See the [community guide](docs/COMMUNITY.md) for the Decision Room, forecasts, accounts and moderation.

## Local development

```bash
npm ci
npm run pilot:setup
npm run dev
npm run typecheck
npm run build
python -m pipeline.indicmind.cli validate
```

The pages are prerendered. Community accounts, discussions, weekly forecasts, feedback and optional visit counting use a Next.js API. Local setup creates private keys in .env.local and uses SQLite. The owner dashboard lives at /owner/. See [deployment](docs/DEPLOYMENT.md) for PostgreSQL and production setup. No AI key is needed.

Completion marks are local to this browser and can be reset in Paths. Reflection storage is opt-in and browser-local. It is best-effort storage: users can clear it, private browsing may discard it, and it is not protection against device compromise or malicious scripts.

## Reference patterns

Viśvarūpa was inspected as an engineering reference. Indic Mind adopts the ideas of versioned knowledge packs, explicit provenance, compile-time preparation, prerendered reading pages and validation gates. It does not copy Viśvarūpa’s interface, branding or product experience. See `docs/REFERENCE.md` for the licensing boundary.
