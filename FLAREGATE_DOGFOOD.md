# Flaregate dogfood — fg-lane2-mailflare

Pin: `9b204ae9cd57` · Launcher: `npx -y --package=github:kanchingyg/flaregate#9b204ae9cd57 flaregate` · Target: [kanchingyg/mailflare](https://github.com/kanchingyg/mailflare) (Workers / vinext / D1 CRM-style SaaS)

## Verdict: **PARTIAL**

## Suitability

**Suitable.** Not a library. Cloudflare Workers entry (`worker.ts`), `wrangler.jsonc`, D1/R2/Queues/DO, edge SaaS mail product.

## Init

`npx -y --package=github:kanchingyg/flaregate#9b204ae9cd57 flaregate init --ref 9b204ae9cd57` succeeded.

- Scripts: `flaregate`, `check`, `ship`, `verify`, `typecheck`, `test:worker`
- `biome.json` baseline, `vitest.config.ts`, `AGENTS.md` flaregate block, Claude hooks
- Deps via **npm** (repo has `package-lock.json`; no bun lock)
- Follow-up needed: `npm run db:bundle` before typecheck (generated `src/plugins/*` are gitignored)
- Init vitest template omitted `remoteBindings: false` → non-interactive worker pool demanded `CLOUDFLARE_API_TOKEN`; set `remoteBindings: false` locally

## check: fail → pass

| Step | Result |
|------|--------|
| Clean tree `bun run check` | ✓ one-liner, infected 0/393, ~0.5s |
| Intentional `string`→`number` break | `tsc` fails **compactly** (1 error, `file:line:col`) |
| Same dirty tree overall `check` | ✗ **not compact**: mode escalates to **full** (393 tests); bun + misrouted worker steps flood output |
| Revert break → `bun run check` | ✓ green again |

`--json` confirmed tsc: single `TS2322` on the dogfood file. Extra failures are runner/plan noise, not the type break.

### Why full mode / noisy tests

1. **dynamicOpaque seeds**: any affected file seeds *all* `dynamicOpaque` modules into the cone (~1100 files even for an unimported leaf) → infected tests > `fullSweepThreshold` (200) → `mode: "full"`.
2. **Worker misclassification**: many `node:test` `tests/*.mjs` files are treated as worker tests (transitive `cloudflare:*` via bundled src) and run under Vitest/Miniflare → fail (e.g. `node:test` externalized, bad mkdir paths). Repo’s real runner is `node --test tests/*.test.mjs`.

## ship (optional)

`bun run ship` on clean tree: **tsc ✓**, lint ✗, bun ✗, worker ✗, security ✗ (D1 `prepare`/module-scope mutable findings), dry-run ! (assets not built). No invented secrets. Ship not green.

## Friction / bugs

- Full-cone escalation via `dynamicOpaque` makes infected `check` useless on this monorepo size.
- `node:test` suite misrouted into Vitest worker pool.
- Generated plugin graph must exist before tsc (`db:bundle`); easy to miss cold.
- Init vitest defaults `remoteBindings: true`.
- `bun run flaregate` rewrites launcher to `bun x` (works); lockfile remains npm.
- Ship security gate flags existing patterns (valuable signal; blocks green ship without product work).

## Bottom line

Gate **inits and typechecks** well; intentional type break **fails compactly on tsc** and clean trees **pass check**. Blast-radius test selection and worker-test routing **do not fit** this repo yet → **PARTIAL**, not PASS.
