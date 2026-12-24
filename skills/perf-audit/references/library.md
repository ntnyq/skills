# Library

Follow public exports through tsdown or the active bundler to emitted files.
Measure packed contents separately from application bytes. Check for bundled
peers, duplicated helpers and unexpected assets.

In an isolated consumer, resolve the built package through its public entry.
Bundle a used named export and compare with an empty entry and a broader import
that uses additional exports. Keep bundler, target and minification fixed.
Inspect retained modules and raw and compressed sizes. Verify unused exports
drop out while CSS, polyfills and registration still work before narrowing
sideEffects. Check supported ESM and CommonJS entry points independently.
