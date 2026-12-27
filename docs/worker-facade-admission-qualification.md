# Worker Facade admission qualification (step C)

Date: 2026-12-26. Baseline: worker-facade master
`d50d9645b08107779e1c9e1ff7b4396c591cd98d`, Console master
`bc1ce4955f40cd4a8035eff5233c2e91545d0d89`, Worker MCP master
`c87404529975bb403bef198d25e996faea95403a`. Vikunja #546.

This record qualifies the projection evidence. It does not change the
admission state: `projectWorkerFacade` still returns
`admission: "unqualified"`, `production: true` still throws
`WORKER_FACADE_PRODUCTION_UNQUALIFIED`, and flipping admission remains an
explicit owner decision.

## Schema pin revalidation

- Pinned schema: `schema/worker-observation-tools.json`, SHA-256
  `f4ad3331c2b8a253f0a3e27e6e1403fbafec0d42bd1efd43a23fc1ebd9c7d36b`,
  source Console `63bf5a54eda9f22f350d5062c9cfd49adb5ffbfb`.
- The Console contract file
  `src/Infrastructure/Worker/worker-observation-contract.ts` and the
  registration draft are unchanged between the pin source and current
  Console master `bc1ce49` (empty diff).
- Regenerating the four tool schemas from current Console master with
  zod `toJSONSchema(schema, { target: "draft-7", io: "input" })` for
  list/status/event/evidence input and output schemas deep-equals the
  pinned tools exactly.
- Worker MCP pins the byte-identical schema file (same SHA-256) and the
  facade commit `f28504b04aff8e326ceb89954aa183672be1fdd7`, now an ancestor
  of facade master.

## Ownership projection

- `main` is always empty, facade enabled or not: the four worker tools
  cannot leak into the main ChatGPT projection through this module.
- Disabled facade projects zero tools. Enabled facade projects exactly the
  four canonical read names, each with one transport alias, read-only
  annotations, and strict (`additionalProperties: false`) schemas.
- Membership is exact: duplicates, write/mutation names and foreign
  `read_.worker.*` names are rejected by `assertExactCapabilitySet`.
- No execution, dispatch or task completion capability is projected.

## Remaining before admission can flip

1. Console shadow registration wired into a serving profile with trusted
   server-side scope (step A gate exists; wiring is separate).
2. Live passive subscription deployment on the owner's machine (step B
   component exists; deployment is owner-qualified).
3. Worker MCP client transport to Console (step D).
4. Explicit owner qualification decision.

Run `npm test`.
