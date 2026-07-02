# fun

A portfolio of small experiments, all reachable from one domain.

## Infrastructure

**Each experiment is deployed independently, on its own subdomain.** The hub at
the root domain is just a fast, static landing page that links out to them.

Why subdomains instead of one shared app or a path-based router:

- **Failure isolation.** None of these experiments need to be robust. If one
  breaks or its build fails, it can't take down the hub or any other
  experiment — they're separate deployments.
- **Independent stacks.** Experiments bundled in later may not even be
  Next.js. Subdomains don't care what's behind them.
- **Performance stays simple.** Each app ships only its own JS. There's no
  shared runtime, no risk of one experiment's dependencies bloating another's
  bundle, and no cross-origin/proxy hop for a "unified" feel that isn't
  needed here — a normal top-level navigation between subdomains is fast and
  needs zero extra infrastructure.

If a specific experiment later wants to feel "inline" under a path instead of
a subdomain (e.g. `fun.dev/stickers` instead of `stickers.fun.dev`), that's a
non-breaking upgrade later via [Vercel multi-zone rewrites](https://vercel.com/docs/multi-zones) —
not something to build ahead of need.

### Repo layout

This repo is a **pnpm workspace monorepo** for experiments built fresh for
the hub. It is not where every experiment lives:

- **First-party experiments** (built for this hub from scratch, like Sticker
  Collage) live here as workspace apps under `apps/`, sharing primitives from
  `packages/`. One repo, one `pnpm install`, independent Vercel deploys per
  app.
- **Bundled-in experiments** (existing repos like `facebook-comment-creator`)
  stay in their own repos with their own deploys. The hub just links to
  wherever they end up living (their own subdomain). Don't migrate them into
  this monorepo — that would trade away the isolation subdomains are for.

```
fun/
  apps/
    hub/            → root domain, the experiments landing page
    stickers/        → stickers.<domain>, the sticker collage tool
  packages/
    canvas/          → shared drag/rotate/scale + PNG export primitives,
                       reused by any first-party experiment with a
                       freeform arrange-and-export canvas
```

### Adding a new first-party experiment

1. `apps/<name>/` — a new Next.js app, its own `package.json` (name it
   `@fun/<name>`), reusing `@fun/canvas` if it needs drag/rotate/scale/export.
2. Add an entry to `apps/hub/lib/experiments.ts` with its subdomain URL.
3. Deploy it as its own Vercel project (see below).

### Linking in an existing/bundled repo

Just add an entry to `apps/hub/lib/experiments.ts` pointing at wherever that
repo is deployed. No code needs to move.

## Development

```bash
pnpm install
pnpm dev:hub        # http://localhost:3000
pnpm dev:stickers   # http://localhost:3001
```

In dev, the hub links to `http://localhost:<port>` for each experiment
automatically (see `experimentUrl()` in `apps/hub/lib/experiments.ts`). In
production it links to `https://<subdomain>.<NEXT_PUBLIC_ROOT_DOMAIN>`, or to
an explicit override env var (e.g. `NEXT_PUBLIC_STICKERS_URL`) if set —
useful before a subdomain's DNS exists yet, or for pointing at a repo that
isn't part of this monorepo at all.

## Deploying (Vercel)

Each app in `apps/*` should be its own Vercel project, all pointed at this
repo:

1. Import this repo into Vercel once per app (**Add New → Project**, same
   repo each time).
2. Set that project's **Root Directory** to `apps/hub` or `apps/stickers`.
   Vercel's Next.js preset handles the rest — no custom build command needed;
   pnpm workspaces resolve `@fun/canvas` automatically.
3. Once you have a domain, attach it to the `hub` project as the apex/root
   domain, and attach `stickers.<domain>` to the `stickers` project.
4. On the `hub` project, set `NEXT_PUBLIC_ROOT_DOMAIN=<domain>` so it can
   compute each experiment's subdomain URL. Set a `NEXT_PUBLIC_<NAME>_URL`
   override instead for any experiment not living at the default
   `<slug>.<domain>` pattern (e.g. one still on its old repo's Vercel URL).

## Experiments

### Sticker Collage (`apps/stickers`)

Drop in images, style them as diecut stickers (a solid outline traced around
the image's alpha silhouette, plus a drop shadow — all baked in client-side
via Canvas2D, no server round-trip), and arrange them into a collage. Drag,
rotate, and scale each sticker directly on the canvas; export the whole thing
as a PNG at your chosen aspect ratio.

Built on `@fun/canvas`, a small package extracting the reusable parts of a
freeform arrange-and-export canvas (pointer-based drag/rotate/scale, PNG
export via Canvas2D) so future first-party experiments with similar canvases
don't rebuild them from scratch. The interaction model is inspired by the
absolutely-positioned, transform-driven canvas in `facebook-comment-creator`.
