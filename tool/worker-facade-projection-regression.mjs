import assert from "node:assert/strict";
import {
  ALIASES, CANONICAL_NAMES, SOURCE_SHA, assertExactCapabilitySet, pinnedTools, projectWorkerFacade, schemaDigest,
} from "../src/projection.js";

assert.equal(SOURCE_SHA, "63bf5a54eda9f22f350d5062c9cfd49adb5ffbfb");
assert.throws(() => projectWorkerFacade({ facadeEnabled: true, production: true }), /WORKER_FACADE_PRODUCTION_UNQUALIFIED/);

const disabled = projectWorkerFacade({ facadeEnabled: false });
assert.deepEqual(disabled.main, []);
assert.deepEqual(disabled.facade, []);
assert.equal(disabled.admission, "unqualified");
assert.equal(disabled.production, false);
for (const name of CANONICAL_NAMES) assert.equal(JSON.stringify(disabled.main).includes(name), false);

const staged = projectWorkerFacade({ facadeEnabled: true });
assert.deepEqual(staged.main, []);
assert.equal(staged.facade.length, 4);
assert.deepEqual(staged.facade.map((tool) => tool.name), CANONICAL_NAMES);
assert.equal(new Set(staged.facade.map((tool) => tool.alias)).size, 4);
for (const tool of staged.facade) {
  assert.equal(ALIASES[tool.alias], tool.name);
  assert.equal(tool.annotations.readOnlyHint, true);
  assert.equal(tool.annotations.destructiveHint, false);
  assert.equal(tool.inputSchema.additionalProperties, false);
  assert.equal(tool.outputSchema.additionalProperties, false);
  const pinned = pinnedTools().find((entry) => entry.name === tool.name);
  assert.deepEqual(tool.inputSchema, pinned.inputSchema);
  assert.deepEqual(tool.outputSchema, pinned.outputSchema);
}
assert.equal(schemaDigest(staged.facade.map(({ name, inputSchema, outputSchema }) => ({ name, inputSchema, outputSchema }))), schemaDigest(pinnedTools()));
assert.throws(() => assertExactCapabilitySet([...CANONICAL_NAMES, CANONICAL_NAMES[0]]), /WORKER_FACADE_DUPLICATE/);
assert.throws(() => assertExactCapabilitySet(["write.worker.session.start", ...CANONICAL_NAMES.slice(1)]), /WORKER_FACADE_MUTATION/);
assert.throws(() => assertExactCapabilitySet([...CANONICAL_NAMES.slice(0, 3), "read_.worker.other"]), /WORKER_FACADE_MEMBERSHIP/);
console.log("WORKER_FACADE_M3_PASS");
