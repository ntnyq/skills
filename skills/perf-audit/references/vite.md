# Vite

Measure time to server readiness, first usable route and a repeat visit separately.
Inspect the first route's module waterfall and transform timings. If a few costly
modules block first navigation, trial a narrow server.warmup.clientFiles list.
Include startup cost and check a second route for regressions.

Trace duplicate dependencies to resolved versions and import paths. Check peer
requirements and singleton behavior before deduplication. For production builds,
compare initial and lazy chunks by route with the same compression settings.
Check request counts and first navigation after changing chunk boundaries.
