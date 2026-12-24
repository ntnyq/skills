# Vitest

Compare full-run wall time with per-file timings. Separate transform, setup,
collection, environment and execution. Worker durations overlap. Check whether
global setup imports a heavy application graph for every small test.

Try a narrower environment for pure logic or fewer workers under memory pressure.
Use related tests for local feedback and retain full coverage for shared setup,
configuration and uncertain dependencies. Before relaxing isolation, check global
state, timers, mocks and DOM cleanup with shuffled and repeated full runs.
Compare test counts, failures and coverage under identical worker limits.
