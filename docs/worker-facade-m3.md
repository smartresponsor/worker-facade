# Worker Facade staged projection (M3)

Baseline: worker-facade `f1324ea743850f5995abd644ed6177473270b82b`.
Console schema source: `63bf5a54eda9f22f350d5062c9cfd49adb5ffbfb`.
Vikunja #546, comments #2686 and #2689.

The facade projects exactly four canonical read capabilities and their transport aliases. The aliases are names for the same schema, not separate handlers. Schemas are the Console draft-7 documents from `worker-observation-contract`, pinned in `schema/worker-observation-tools.json`.

`projectWorkerFacade` keeps those tools out of the main projection. `production: true` throws `WORKER_FACADE_PRODUCTION_UNQUALIFIED`. Console admission is not qualified by this commit, so the returned admission is `unqualified`.

Run `npm test`. No runtime is started and no Console admission file is changed.
