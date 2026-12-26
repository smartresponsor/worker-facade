import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

/** Staged projection of the four Console worker capabilities.
 * Schemas are the pinned Console contract, not a second implementation.
 * Production exposure stays closed until Console admission is qualified. */
const pin = JSON.parse(readFileSync(new URL("../schema/worker-observation-tools.json", import.meta.url), "utf8"));

export const SOURCE_SHA = "63bf5a54eda9f22f350d5062c9cfd49adb5ffbfb";
export const CANONICAL_NAMES = [
  "read_.worker.session.list",
  "read_.worker.session.status",
  "read_.worker.event.read",
  "read_.worker.evidence.get",
];
export const ALIASES = {
  read__worker_session_list: "read_.worker.session.list",
  read__worker_session_status: "read_.worker.session.status",
  read__worker_event_read: "read_.worker.event.read",
  read__worker_evidence_get: "read_.worker.evidence.get",
};

export function assertExactCapabilitySet(names) {
  if (!Array.isArray(names) || names.length !== CANONICAL_NAMES.length || new Set(names).size !== names.length) {
    throw new Error("WORKER_FACADE_DUPLICATE");
  }
  if (names.some((name) => !name.startsWith("read_.worker."))) throw new Error("WORKER_FACADE_MUTATION");
  if (names.some((name, index) => name !== CANONICAL_NAMES[index])) throw new Error("WORKER_FACADE_MEMBERSHIP");
}

export function projectWorkerFacade({ facadeEnabled = false, production = false } = {}) {
  if (production) throw new Error("WORKER_FACADE_PRODUCTION_UNQUALIFIED");
  if (pin.schema !== "cmcp.worker-facade-schema/v1" || pin.source !== SOURCE_SHA) throw new Error("WORKER_FACADE_SOURCE");
  const names = pin.tools.map((tool) => tool.name);
  assertExactCapabilitySet(names);
  for (const tool of pin.tools) {
    if (tool.inputSchema?.additionalProperties !== false || tool.outputSchema?.additionalProperties !== false) {
      throw new Error("WORKER_FACADE_SCHEMA");
    }
  }
  const facade = facadeEnabled ? pin.tools.map((tool) => {
    const alias = Object.entries(ALIASES).find(([, canonical]) => canonical === tool.name)?.[0];
    if (!alias) throw new Error("WORKER_FACADE_ALIAS");
    return {
      name: tool.name,
      alias,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    };
  }) : [];
  return { admission: "unqualified", production: false, main: [], facade };
}

export function schemaDigest(tools) {
  return createHash("sha256").update(JSON.stringify(tools)).digest("hex");
}

export function pinnedTools() {
  return pin.tools;
}
