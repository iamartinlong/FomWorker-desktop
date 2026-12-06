// apps/fom-client/plugins/office-console/index.ts
import { existsSync as existsSync7 } from "node:fs";
import { join as join12 } from "node:path";
import z from "@deepseek-ai/schemastery";

// apps/fom-client/plugins/office-authz/roles.ts
var ACTION_POLICY = Object.freeze({
  "console.view": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "capability.toggle": { allow: ["owner", "admin"], requiresApproval: false },
  "bundle.install": { allow: ["owner", "admin"], requiresApproval: true },
  "bundle.remove": { allow: ["owner", "admin"], requiresApproval: true },
  "connector.install": { allow: ["owner", "admin"], requiresApproval: true },
  "connector.remove": { allow: ["owner", "admin"], requiresApproval: true },
  "connector.test": { allow: ["owner", "admin"], requiresApproval: false },
  "config.edit": { allow: ["owner", "admin"], requiresApproval: true },
  "skill.create": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "skill.update": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "skill.remove": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "skill.export": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "skill.usage": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "skill.setEnabled": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "skill.import": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "expert.create": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "expert.update": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "expert.remove": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "expert.export": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "expert.import": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "team.create": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "team.update": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "team.remove": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "team.export": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "team.import": { allow: ["owner", "admin", "member"], requiresApproval: false },
  "installer.set": { allow: ["owner"], requiresApproval: false },
  "approval.decide": { allow: ["owner", "admin"], requiresApproval: false }
});
var OFFICE_ACTIONS = Object.freeze([
  "console.view",
  "capability.toggle",
  "bundle.install",
  "bundle.remove",
  "connector.install",
  "connector.remove",
  "connector.test",
  "config.edit",
  "skill.create",
  "skill.update",
  "skill.remove",
  "skill.export",
  "skill.usage",
  "skill.setEnabled",
  "skill.import",
  "expert.create",
  "expert.update",
  "expert.remove",
  "expert.export",
  "expert.import",
  "team.create",
  "team.update",
  "team.remove",
  "team.export",
  "team.import",
  "installer.set",
  "approval.decide"
]);
var OFFICE_ROLES = Object.freeze(["owner", "admin", "member", "guest"]);
function can(role, action) {
  const policy = ACTION_POLICY[action];
  return policy !== void 0 && policy.allow.includes(role);
}
function requiresApproval(action) {
  const policy = ACTION_POLICY[action];
  return policy === void 0 ? true : policy.requiresApproval;
}

// apps/fom-client/plugins/office-console/actions-route.ts
var ACTIONS_ROUTE = "/office/console/actions";
function parseRole(url) {
  const value = new URL(url ?? "/", "http://localhost").searchParams.get("role");
  if (value === null) return void 0;
  return OFFICE_ROLES.includes(value) ? value : void 0;
}
function json(response, status, body) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}
function createActionsHandler(authz) {
  return (request, response) => {
    if (request.method !== "GET") {
      json(response, 405, { code: "method-not-allowed" });
      return;
    }
    const role = parseRole(request.url);
    if (role === void 0) {
      json(response, 400, { code: "role-required", roles: OFFICE_ROLES });
      return;
    }
    const decisions = OFFICE_ACTIONS.map((action) => ({
      action,
      allowed: authz.can(role, action),
      requiresApproval: authz.requiresApproval(action)
    }));
    json(response, 200, { role, decisions });
  };
}

// apps/fom-client/plugins/office-authz/actions.ts
async function runConsoleAction(input, execute) {
  if (!can(input.role, input.action)) {
    return { status: "forbidden", reason: `\u89D2\u8272 ${input.role} \u4E0D\u5141\u8BB8\u52A8\u4F5C ${input.action}` };
  }
  if (requiresApproval(input.action) && !input.approved) {
    return { status: "needs-approval" };
  }
  return { status: "done", value: await execute() };
}

// apps/fom-client/plugins/office-console/console-actions.ts
var WRITE_ROUTE = "/api/office/console/action";
function createEchoExecutor() {
  return (action, payload) => ({ echoed: { action, payload } });
}
function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}
function parseWriteInput(body) {
  if (typeof body !== "object" || body === null) return void 0;
  const record2 = body;
  const action = record2.action;
  if (typeof action !== "string" || !OFFICE_ACTIONS.includes(action)) return void 0;
  return { action, payload: record2.payload, ...typeof record2.approvalId === "string" ? { approvalId: record2.approvalId } : {} };
}
function createWriteFetch(authz, execute, operatorRole, approvals) {
  return async (request) => {
    void authz;
    if (request.method !== "POST") return jsonResponse(405, { code: "method-not-allowed" });
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(400, { code: "invalid-json" });
    }
    const input = parseWriteInput(body);
    if (input === void 0) {
      return jsonResponse(400, { code: "invalid-input", actions: OFFICE_ACTIONS });
    }
    const approved = input.approvalId !== void 0 && approvals.consume(input.approvalId, input.action, input.payload);
    let result;
    try {
      result = await runConsoleAction({ role: operatorRole, action: input.action, approved }, () => execute(input.action, input.payload));
    } catch (error) {
      const code = error?.code;
      if (code === "invalid-input") {
        return jsonResponse(400, { code: "invalid-input", message: error instanceof Error ? error.message : String(error) });
      }
      return jsonResponse(500, { code: "execution-failed", message: error instanceof Error ? error.message : String(error) });
    }
    if (result.status === "done") return jsonResponse(200, result);
    if (result.status === "forbidden") return jsonResponse(403, result);
    const record2 = approvals.request(input.action, input.payload);
    return jsonResponse(202, { status: "needs-approval", approvalId: record2.id });
  };
}

// apps/fom-client/plugins/office-skills/managed.ts
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
var MANAGED_SKILLS_DIR = "skills";
function isValidSkillSlug(slug) {
  return /^[a-z0-9][a-z0-9._-]*$/u.test(slug);
}
function renderSkillMarkdown(spec) {
  return `---
name: ${spec.name}
description: ${spec.description}
---

${spec.body.trim()}
`;
}
function parseSkillFrontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/u.exec(raw);
  if (match === null) return {};
  const out = {};
  for (const line of match[1].split(/\r?\n/u)) {
    const m = /^(name|description):\s*(.*)$/u.exec(line.trim());
    if (m !== null) out[m[1]] = m[2].trim();
  }
  return out;
}
function skillBody(raw) {
  const match = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/u.exec(raw);
  return (match === null ? raw : raw.slice(match[0].length)).trim();
}
function writeManagedSkill(root, spec) {
  if (!isValidSkillSlug(spec.slug)) throw new Error(`\u975E\u6CD5\u6280\u80FD slug\uFF1A${spec.slug}`);
  const directory = join(root, spec.slug);
  mkdirSync(directory, { recursive: true });
  const path = join(directory, "SKILL.md");
  writeFileSync(path, renderSkillMarkdown(spec));
  return path;
}
function removeManagedSkill(root, slug) {
  if (!isValidSkillSlug(slug)) return false;
  const directory = join(root, slug);
  if (!existsSync(directory)) return false;
  rmSync(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  return true;
}
function readManagedSkill(root, slug) {
  try {
    return readFileSync(join(root, slug, "SKILL.md"), "utf8");
  } catch {
    return void 0;
  }
}

// apps/fom-client/plugins/office-experts/delta.ts
import { existsSync as existsSync2, mkdirSync as mkdirSync2, readFileSync as readFileSync2, readdirSync as readdirSync2, rmSync as rmSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { join as join2 } from "node:path";
var EXPERT_PRESETS_DIR = "presets";
function isValidExpertId(id) {
  return /^[a-z0-9][a-z0-9._-]*$/u.test(id);
}
function asRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
}
function strArray(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : void 0;
}
function parseExpertDelta(value) {
  const problems = [];
  const r = asRecord(value);
  if (r === void 0) return { problems: ["delta \u4E0D\u662F\u5BF9\u8C61"] };
  const id = typeof r.id === "string" ? r.id : "";
  const name2 = typeof r.name === "string" ? r.name : "";
  if (!isValidExpertId(id)) problems.push(`id \u975E\u6CD5\uFF1A${JSON.stringify(r.id)}`);
  if (name2 === "") problems.push("\u7F3A name");
  if (problems.length > 0) return { problems };
  const persona = asRecord(r.persona) ?? {};
  const tools = asRecord(r.tools) ?? {};
  return {
    problems,
    delta: {
      id,
      name: name2,
      description: typeof r.description === "string" ? r.description : "",
      ...typeof r.order === "number" ? { order: r.order } : {},
      persona: {
        ...typeof persona.prefix === "string" ? { prefix: persona.prefix } : {},
        ...typeof persona.suffix === "string" ? { suffix: persona.suffix } : {}
      },
      tools: {
        ...strArray(tools.enable) === void 0 ? {} : { enable: strArray(tools.enable) },
        ...strArray(tools.disable) === void 0 ? {} : { disable: strArray(tools.disable) }
      },
      ...strArray(r.skills) === void 0 ? {} : { skills: strArray(r.skills) },
      ...strArray(r.examples) === void 0 ? {} : { examples: strArray(r.examples) }
    }
  };
}
function listExpertDeltas(dir) {
  try {
    return readdirSync2(dir, { withFileTypes: true }).filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map((entry) => entry.name.slice(0, -".json".length)).filter(isValidExpertId).sort();
  } catch {
    return [];
  }
}
function readExpertDelta(dir, id) {
  try {
    return parseExpertDelta(JSON.parse(readFileSync2(join2(dir, `${id}.json`), "utf8"))).delta;
  } catch {
    return void 0;
  }
}
function writeExpertDelta(dir, delta) {
  if (!isValidExpertId(delta.id)) throw new Error(`\u975E\u6CD5\u4E13\u5BB6 id\uFF1A${delta.id}`);
  mkdirSync2(dir, { recursive: true });
  const path = join2(dir, `${delta.id}.json`);
  writeFileSync2(path, `${JSON.stringify(delta, void 0, 2)}
`);
  return path;
}
function removeExpertDelta(dir, id) {
  if (!isValidExpertId(id)) return false;
  const path = join2(dir, `${id}.json`);
  if (!existsSync2(path)) return false;
  rmSync2(path, { force: true });
  return true;
}

// apps/fom-client/plugins/office-experts/team.ts
import { existsSync as existsSync3, mkdirSync as mkdirSync3, readFileSync as readFileSync3, readdirSync as readdirSync3, rmSync as rmSync3, writeFileSync as writeFileSync3 } from "node:fs";
import { join as join3 } from "node:path";
var TEAM_DIR = "teams";
function asRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
}
function parseTeamSpec(value) {
  const problems = [];
  const r = asRecord2(value);
  if (r === void 0) return { problems: ["\u56E2\u961F\u4E0D\u662F\u5BF9\u8C61"] };
  const id = typeof r.id === "string" ? r.id : "";
  const name2 = typeof r.name === "string" ? r.name : "";
  if (!isValidExpertId(id)) problems.push(`id \u975E\u6CD5\uFF1A${JSON.stringify(r.id)}`);
  if (name2 === "") problems.push("\u7F3A name");
  const rawRoles = Array.isArray(r.roles) ? r.roles : [];
  const roles = [];
  for (const item of rawRoles) {
    const role = asRecord2(item);
    if (role === void 0) continue;
    const roleName = typeof role.name === "string" ? role.name.trim() : "";
    if (roleName === "") continue;
    roles.push({
      name: roleName,
      ...typeof role.persona === "string" && role.persona !== "" ? { persona: role.persona } : {},
      ...typeof role.model === "string" && role.model !== "" ? { model: role.model } : {}
    });
  }
  if (roles.length === 0) problems.push("\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u89D2\u8272");
  if (roles.length > 8) problems.push("\u89D2\u8272\u6700\u591A 8 \u4E2A");
  if (problems.length > 0) return { problems };
  const lead = typeof r.lead === "string" && r.lead !== "" ? r.lead : void 0;
  if (lead !== void 0 && !isValidExpertId(lead)) problems.push(`lead \u975E\u6CD5\uFF1A${lead}`);
  if (problems.length > 0) return { problems };
  return {
    problems,
    team: {
      id,
      name: name2,
      description: typeof r.description === "string" ? r.description : "",
      ...lead === void 0 ? {} : { lead },
      roles,
      strategy: r.strategy === "sequential" ? "sequential" : "parallel"
    }
  };
}
function listTeamIds(dir) {
  try {
    return readdirSync3(dir, { withFileTypes: true }).filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map((entry) => entry.name.slice(0, -".json".length)).filter(isValidExpertId).sort();
  } catch {
    return [];
  }
}
function readTeamSpec(dir, id) {
  try {
    return parseTeamSpec(JSON.parse(readFileSync3(join3(dir, `${id}.json`), "utf8"))).team;
  } catch {
    return void 0;
  }
}
function listTeamSpecs(dir) {
  const teams = [];
  for (const id of listTeamIds(dir)) {
    const team = readTeamSpec(dir, id);
    if (team !== void 0) teams.push(team);
  }
  return teams;
}
function writeTeamSpec(dir, team) {
  if (!isValidExpertId(team.id)) throw new Error(`\u975E\u6CD5\u56E2\u961F id\uFF1A${team.id}`);
  mkdirSync3(dir, { recursive: true });
  const path = join3(dir, `${team.id}.json`);
  writeFileSync3(path, `${JSON.stringify(team, void 0, 2)}
`);
  return path;
}
function removeTeamSpec(dir, id) {
  if (!isValidExpertId(id)) return false;
  const path = join3(dir, `${id}.json`);
  if (!existsSync3(path)) return false;
  rmSync3(path, { force: true });
  return true;
}

// apps/fom-client/plugins/office-console/portable.ts
var PORTABLE_VERSION = 1;
var SKILL_KIND = "fom-skill";
var EXPERT_KIND = "fom-expert";
var TEAM_KIND = "fom-team";
function asRecord3(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
}
function exportSkill(spec) {
  return { kind: SKILL_KIND, version: PORTABLE_VERSION, slug: spec.slug, name: spec.name, description: spec.description, body: spec.body };
}
function exportExpert(delta) {
  return {
    kind: EXPERT_KIND,
    version: PORTABLE_VERSION,
    id: delta.id,
    name: delta.name,
    description: delta.description,
    persona: { ...delta.persona },
    tools: { ...delta.tools },
    ...delta.skills === void 0 ? {} : { skills: [...delta.skills] },
    ...delta.examples === void 0 ? {} : { examples: [...delta.examples] }
  };
}
function parsePortableSkill(value) {
  const problems = [];
  const r = asRecord3(value);
  if (r === void 0) return { problems: ["\u4E0D\u662F\u5BF9\u8C61"] };
  if (r.kind !== SKILL_KIND) problems.push(`kind \u987B\u4E3A ${SKILL_KIND}\uFF08\u6536\u5230 ${JSON.stringify(r.kind)}\uFF09`);
  if (r.version !== PORTABLE_VERSION) problems.push(`version \u987B\u4E3A ${PORTABLE_VERSION}\uFF08\u6536\u5230 ${JSON.stringify(r.version)}\uFF09`);
  const slug = typeof r.slug === "string" ? r.slug : "";
  const name2 = typeof r.name === "string" ? r.name : "";
  const body = typeof r.body === "string" ? r.body : "";
  if (!isValidSkillSlug(slug)) problems.push(`slug \u975E\u6CD5\uFF1A${JSON.stringify(r.slug)}`);
  if (name2 === "") problems.push("\u7F3A name");
  if (body === "") problems.push("\u7F3A body");
  if (problems.length > 0) return { problems };
  return {
    problems,
    skill: { kind: SKILL_KIND, version: PORTABLE_VERSION, slug, name: name2, description: typeof r.description === "string" ? r.description : "", body }
  };
}
function parsePortableExpert(value) {
  const r = asRecord3(value);
  if (r === void 0) return { problems: ["\u4E0D\u662F\u5BF9\u8C61"] };
  const problems = [];
  if (r.kind !== EXPERT_KIND) problems.push(`kind \u987B\u4E3A ${EXPERT_KIND}\uFF08\u6536\u5230 ${JSON.stringify(r.kind)}\uFF09`);
  if (r.version !== PORTABLE_VERSION) problems.push(`version \u987B\u4E3A ${PORTABLE_VERSION}\uFF08\u6536\u5230 ${JSON.stringify(r.version)}\uFF09`);
  const { delta, problems: deltaProblems } = parseExpertDelta(value);
  problems.push(...deltaProblems);
  if (problems.length > 0 || delta === void 0) return { problems };
  return { problems, expert: exportExpert(delta) };
}
function portableKind(value) {
  const kind = asRecord3(value)?.kind;
  if (kind === SKILL_KIND) return "skill";
  if (kind === EXPERT_KIND) return "expert";
  if (kind === TEAM_KIND) return "team";
  return void 0;
}
function exportTeam(team) {
  return {
    kind: TEAM_KIND,
    version: PORTABLE_VERSION,
    team: { ...team, roles: team.roles.map((role) => ({ ...role })) }
  };
}
function parsePortableTeam(value) {
  const r = asRecord3(value);
  if (r === void 0) return { problems: ["\u4E0D\u662F\u5BF9\u8C61"] };
  const problems = [];
  if (r.kind !== TEAM_KIND) problems.push(`kind \u987B\u4E3A ${TEAM_KIND}\uFF08\u6536\u5230 ${JSON.stringify(r.kind)}\uFF09`);
  if (r.version !== PORTABLE_VERSION) problems.push(`version \u987B\u4E3A ${PORTABLE_VERSION}\uFF08\u6536\u5230 ${JSON.stringify(r.version)}\uFF09`);
  const { team, problems: teamProblems } = parseTeamSpec(r.team);
  problems.push(...teamProblems);
  if (problems.length > 0 || team === void 0) return { problems };
  return { problems, team };
}

// apps/fom-client/plugins/office-console/executor.ts
var OfficeInputError = class extends Error {
  code = "invalid-input";
  constructor(message) {
    super(message);
    this.name = "OfficeInputError";
  }
};
function createCapabilityStore(seed, persist) {
  const map = new Map(seed.map((entry) => [entry.id, { id: entry.id, enabled: entry.enabled }]));
  const notify = () => {
    persist?.([...map.values()].map((state) => ({ ...state })));
  };
  return {
    list: () => [...map.values()].map((state) => ({ ...state })),
    get: (id) => {
      const state = map.get(id);
      return state === void 0 ? void 0 : { ...state };
    },
    setEnabled: (id, enabled) => {
      const state = map.get(id);
      if (state === void 0) return void 0;
      state.enabled = enabled;
      notify();
      return { ...state };
    },
    sync: (seed2) => {
      let added = false;
      for (const entry of seed2) {
        if (map.has(entry.id)) continue;
        map.set(entry.id, { id: entry.id, enabled: entry.enabled });
        added = true;
      }
      if (added) notify();
    }
  };
}
function record(payload) {
  return typeof payload === "object" && payload !== null ? payload : {};
}
function createConsoleExecutor(deps) {
  return async (action, payload) => {
    const p = record(payload);
    switch (action) {
      case "capability.toggle": {
        const id = p.id;
        const on = p.on;
        if (typeof id !== "string" || typeof on !== "boolean") throw new OfficeInputError("capability.toggle \u9700\u8981 { id, on }");
        const next = deps.store.setEnabled(id, on);
        if (next === void 0) throw new OfficeInputError(`\u672A\u77E5\u80FD\u529B\uFF1A${id}`);
        return { capability: next };
      }
      case "bundle.install":
      case "bundle.remove": {
        const spec = p.spec;
        if (typeof spec !== "string" || spec === "") throw new OfficeInputError(`${action} \u9700\u8981 { spec }`);
        if (deps.installer === void 0) return { dryRun: true, action, spec };
        const result = action === "bundle.install" ? await deps.installer.install(spec) : await deps.installer.remove(spec);
        return { result };
      }
      case "connector.install":
      case "connector.remove": {
        const id = p.id;
        const ref = p.ref;
        if (typeof id !== "string" || id === "") throw new OfficeInputError(`${action} \u9700\u8981 { id }`);
        if (typeof ref !== "string" || ref === "") throw new OfficeInputError(`${action} \u9700\u8981 { ref }`);
        const install = action === "connector.install";
        if (deps.installer === void 0) return { dryRun: true, action, id, ref };
        const spec = deps.connectorSpec?.(ref) ?? { install: ref, remove: ref };
        const result = install ? await deps.installer.install(spec.install) : await deps.installer.remove(spec.remove);
        const capability = deps.store.setEnabled(id, install);
        return { connector: capability ?? { id, enabled: install }, result };
      }
      case "config.edit":
        return { accepted: true, action, payload: p };
      case "skill.create":
      case "skill.update": {
        const slug = p.slug;
        const name2 = p.name;
        const body = p.body;
        if (typeof slug !== "string" || slug === "") throw new OfficeInputError(`${action} \u9700\u8981 { slug }`);
        if (typeof name2 !== "string" || name2 === "") throw new OfficeInputError(`${action} \u9700\u8981 { name }`);
        if (typeof body !== "string" || body === "") throw new OfficeInputError(`${action} \u9700\u8981 { body }`);
        if (!isValidSkillSlug(slug)) throw new OfficeInputError(`\u975E\u6CD5\u6280\u80FD slug\uFF1A${slug}`);
        if (deps.skills === void 0) return { dryRun: true, action, slug };
        const spec = { slug, name: name2, description: typeof p.description === "string" ? p.description : "", body };
        if (action === "skill.update") {
          if (deps.skills.read(slug) === void 0) throw new OfficeInputError(`\u6280\u80FD\u4E0D\u5B58\u5728\uFF1A${slug}`);
          return { skill: { slug, path: deps.skills.update(spec) } };
        }
        return { skill: { slug, path: deps.skills.create(spec) } };
      }
      case "skill.setEnabled": {
        const name2 = p.name;
        const enabled = p.enabled;
        if (typeof name2 !== "string" || name2 === "") throw new OfficeInputError("skill.setEnabled \u9700\u8981 { name }");
        if (typeof enabled !== "boolean") throw new OfficeInputError("skill.setEnabled \u9700\u8981 { enabled: boolean }");
        if (deps.skills?.setEnabled === void 0) return { dryRun: true, action, name: name2, enabled };
        deps.skills.setEnabled(name2, enabled);
        return { skill: { name: name2, enabled } };
      }
      case "skill.usage": {
        const slug = p.slug;
        if (typeof slug !== "string" || slug === "") throw new OfficeInputError("skill.usage \u9700\u8981 { slug }");
        if (deps.experts === void 0) return { dryRun: true, action, slug };
        return { skill: { slug, experts: deps.experts.usage?.(slug) ?? [] } };
      }
      case "skill.remove": {
        const slug = p.slug;
        if (typeof slug !== "string" || slug === "") throw new OfficeInputError("skill.remove \u9700\u8981 { slug }");
        if (deps.skills === void 0) return { dryRun: true, action, slug };
        return { skill: { slug, removed: deps.skills.remove(slug) } };
      }
      case "skill.export": {
        const slug = p.slug;
        if (typeof slug !== "string" || slug === "") throw new OfficeInputError("skill.export \u9700\u8981 { slug }");
        if (deps.skills === void 0) return { dryRun: true, action, slug };
        const spec = deps.skills.read(slug);
        if (spec === void 0) throw new OfficeInputError(`\u6280\u80FD\u4E0D\u5B58\u5728\uFF1A${slug}`);
        return { bundle: exportSkill(spec) };
      }
      case "skill.import": {
        const { skill, problems } = parsePortableSkill(p.bundle);
        if (skill === void 0) throw new OfficeInputError(`\u6280\u80FD\u5305\u975E\u6CD5\uFF1A${problems.join("\uFF1B")}`);
        if (deps.skills === void 0) return { dryRun: true, action, slug: skill.slug };
        const path = deps.skills.create(skill);
        return { skill: { slug: skill.slug, path } };
      }
      case "expert.create": {
        const id = p.id;
        const name2 = p.name;
        if (typeof id !== "string" || id === "") throw new OfficeInputError("expert.create \u9700\u8981 { id }");
        if (typeof name2 !== "string" || name2 === "") throw new OfficeInputError("expert.create \u9700\u8981 { name }");
        if (!isValidExpertId(id)) throw new OfficeInputError(`\u975E\u6CD5\u4E13\u5BB6 id\uFF1A${id}`);
        if (deps.experts === void 0) return { dryRun: true, action, id };
        const record2 = (key) => typeof p[key] === "object" && p[key] !== null ? p[key] : {};
        const path = await deps.experts.create({
          id,
          name: name2,
          description: typeof p.description === "string" ? p.description : "",
          persona: record2("persona"),
          tools: record2("tools"),
          ...Array.isArray(p.skills) ? { skills: p.skills.filter((s) => typeof s === "string") } : {},
          ...Array.isArray(p.examples) ? { examples: p.examples.filter((s) => typeof s === "string") } : {}
        });
        return { expert: { id, path } };
      }
      case "expert.update": {
        const id = p.id;
        const name2 = p.name;
        if (typeof id !== "string" || id === "") throw new OfficeInputError("expert.update \u9700\u8981 { id }");
        if (typeof name2 !== "string" || name2 === "") throw new OfficeInputError("expert.update \u9700\u8981 { name }");
        if (!isValidExpertId(id)) throw new OfficeInputError(`\u975E\u6CD5\u4E13\u5BB6 id\uFF1A${id}`);
        if (deps.experts === void 0) return { dryRun: true, action, id };
        if (deps.experts.read(id) === void 0) throw new OfficeInputError(`\u4E13\u5BB6\u4E0D\u5B58\u5728\uFF1A${id}`);
        const record2 = (key) => typeof p[key] === "object" && p[key] !== null ? p[key] : {};
        const path = await deps.experts.update({
          id,
          name: name2,
          description: typeof p.description === "string" ? p.description : "",
          persona: record2("persona"),
          tools: record2("tools"),
          ...Array.isArray(p.skills) ? { skills: p.skills.filter((s) => typeof s === "string") } : {},
          ...Array.isArray(p.examples) ? { examples: p.examples.filter((s) => typeof s === "string") } : {}
        });
        return { expert: { id, path } };
      }
      case "expert.remove": {
        const id = p.id;
        if (typeof id !== "string" || id === "") throw new OfficeInputError("expert.remove \u9700\u8981 { id }");
        if (deps.experts === void 0) return { dryRun: true, action, id };
        return { expert: { id, removed: deps.experts.remove(id) } };
      }
      case "expert.export": {
        const id = p.id;
        if (typeof id !== "string" || id === "") throw new OfficeInputError("expert.export \u9700\u8981 { id }");
        if (deps.experts === void 0) return { dryRun: true, action, id };
        const spec = deps.experts.read(id);
        if (spec === void 0) throw new OfficeInputError(`\u4E13\u5BB6\u4E0D\u5B58\u5728\uFF1A${id}`);
        return { bundle: exportExpert(spec) };
      }
      case "expert.import": {
        const { expert, problems } = parsePortableExpert(p.bundle);
        if (expert === void 0) throw new OfficeInputError(`\u4E13\u5BB6\u5305\u975E\u6CD5\uFF1A${problems.join("\uFF1B")}`);
        if (deps.experts === void 0) return { dryRun: true, action, id: expert.id };
        const path = await deps.experts.create(expert);
        return { expert: { id: expert.id, path } };
      }
      case "team.create":
      case "team.update": {
        const { team, problems } = parseTeamSpec({
          id: p.id,
          name: p.name,
          description: p.description,
          lead: p.lead,
          roles: p.roles,
          strategy: p.strategy
        });
        if (team === void 0) throw new OfficeInputError(`\u4E13\u5BB6\u56E2\u5B9A\u4E49\u975E\u6CD5\uFF1A${problems.join("\uFF1B")}`);
        const creating = action === "team.create";
        if (deps.teams === void 0) return { dryRun: true, action, id: team.id };
        if (!creating && deps.teams.read(team.id) === void 0) throw new OfficeInputError(`\u4E13\u5BB6\u56E2\u4E0D\u5B58\u5728\uFF1A${team.id}`);
        const path = creating ? await deps.teams.create(team) : await deps.teams.update(team);
        return { team: { id: team.id, path } };
      }
      case "team.remove": {
        const id = p.id;
        if (typeof id !== "string" || id === "") throw new OfficeInputError("team.remove \u9700\u8981 { id }");
        if (deps.teams === void 0) return { dryRun: true, action, id };
        return { team: { id, removed: deps.teams.remove(id) } };
      }
      case "team.export": {
        const id = p.id;
        if (typeof id !== "string" || id === "") throw new OfficeInputError("team.export \u9700\u8981 { id }");
        if (deps.teams === void 0) return { dryRun: true, action, id };
        const team = deps.teams.read(id);
        if (team === void 0) throw new OfficeInputError(`\u4E13\u5BB6\u56E2\u4E0D\u5B58\u5728\uFF1A${id}`);
        return { bundle: exportTeam(team) };
      }
      case "team.import": {
        const { team, problems } = parsePortableTeam(p.bundle);
        if (team === void 0) throw new OfficeInputError(`\u4E13\u5BB6\u56E2\u5305\u975E\u6CD5\uFF1A${problems.join("\uFF1B")}`);
        if (deps.teams === void 0) return { dryRun: true, action, id: team.id };
        const path = deps.teams.read(team.id) === void 0 ? await deps.teams.create(team) : await deps.teams.update(team);
        return { team: { id: team.id, path } };
      }
      case "connector.test": {
        const slug = p.slug;
        if (typeof slug !== "string" || slug === "") throw new OfficeInputError("connector.test \u9700\u8981 { slug }");
        if (deps.connectorTest === void 0) return { dryRun: true, action, slug };
        return { connector: await deps.connectorTest(slug) };
      }
      case "installer.set": {
        const enabled = p.enabled;
        if (typeof enabled !== "boolean") throw new OfficeInputError("installer.set \u9700\u8981 { enabled: boolean }");
        if (deps.installerSetting === void 0) return { dryRun: true, action, enabled };
        return { installer: { enabled: deps.installerSetting.set(enabled) } };
      }
      case "approval.decide": {
        const id = p.id;
        const decision = p.decision;
        if (typeof id !== "string" || decision !== "grant" && decision !== "reject") {
          throw new OfficeInputError("approval.decide \u9700\u8981 { id, decision: grant|reject }");
        }
        if (deps.approvals === void 0) throw new Error("approval.decide \u4E0D\u53EF\u7528\uFF1A\u672A\u6CE8\u5165\u5BA1\u6279\u5B58\u50A8");
        const record2 = decision === "grant" ? deps.approvals.grant(id) : deps.approvals.reject(id);
        if (record2 === void 0) throw new OfficeInputError(`\u5BA1\u6279\u4E0D\u53EF\u88C1\u51B3\uFF08\u4E0D\u5B58\u5728\u6216\u975E pending\uFF09\uFF1A${id}`);
        return { approval: record2 };
      }
      default:
        throw new OfficeInputError(`\u672A\u5904\u7406\u7684\u52A8\u4F5C\uFF1A${String(action)}`);
    }
  };
}

// apps/fom-client/plugins/office-console/approvals.ts
import { createHash, randomUUID } from "node:crypto";
function stable(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  const record2 = value;
  const keys = Object.keys(record2).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stable(record2[key])}`).join(",")}}`;
}
function digestOf(action, payload) {
  return createHash("sha1").update(stable({ action, payload })).digest("hex");
}
function createApprovalStore(newId = randomUUID, options = {}) {
  const map = /* @__PURE__ */ new Map();
  for (const record2 of options.initial ?? []) map.set(record2.id, { ...record2 });
  const notify = () => {
    options.persist?.([...map.values()].map((record2) => ({ ...record2 })));
  };
  return {
    request(action, payload) {
      const digest = digestOf(action, payload);
      for (const record3 of map.values()) {
        if (record3.status === "pending" && record3.action === action && record3.digest === digest) return record3;
      }
      const record2 = { id: newId(), action, digest, status: "pending" };
      map.set(record2.id, record2);
      notify();
      return record2;
    },
    get: (id) => {
      const record2 = map.get(id);
      return record2 === void 0 ? void 0 : { ...record2 };
    },
    list: () => [...map.values()].map((record2) => ({ ...record2 })),
    grant(id) {
      const record2 = map.get(id);
      if (record2 === void 0 || record2.status !== "pending") return void 0;
      record2.status = "granted";
      notify();
      return { ...record2 };
    },
    reject(id) {
      const record2 = map.get(id);
      if (record2 === void 0 || record2.status !== "pending") return void 0;
      record2.status = "rejected";
      notify();
      return { ...record2 };
    },
    consume(id, action, payload) {
      const record2 = map.get(id);
      if (record2 === void 0 || record2.status !== "granted") return false;
      if (record2.action !== action || record2.digest !== digestOf(action, payload)) return false;
      record2.status = "consumed";
      notify();
      return true;
    }
  };
}

// apps/fom-client/plugins/office-console/installer.ts
function requirePluginManager(resolve) {
  const pm = resolve();
  if (pm === void 0) {
    throw new Error("office-console: pluginManager \u670D\u52A1\u4E0D\u53EF\u7528\uFF08\u88C5\u5378\u5DF2\u964D\u7EA7\uFF1B\u63A7\u5236\u53F0\u5176\u4F59\u529F\u80FD\u4E0D\u53D7\u5F71\u54CD\uFF09");
  }
  return pm;
}
function createPluginManagerInstaller(resolve) {
  return {
    install: async (spec) => requirePluginManager(resolve).installBundle(spec),
    remove: async (spec) => requirePluginManager(resolve).removeBundle(spec)
  };
}
function createConnectorInstaller(resolve) {
  return {
    installBundle: async (spec) => requirePluginManager(resolve).installBundle(spec),
    removeBundle: async (name2) => requirePluginManager(resolve).removeBundle(name2)
  };
}

// apps/fom-client/plugins/office-console/connector-routes.ts
var CONNECTOR_ROUTE = "/api/office/connector";
var CONNECTOR_ACTION = "connector.install";
function jsonResponse2(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}
function slugOf(request) {
  const value = new URL(request.url).searchParams.get("slug");
  return value !== null && value !== "" ? value : void 0;
}
function createConnectorFetch(authz, operatorRole, connectors) {
  return async (request) => {
    if (!OFFICE_ROLES.includes(operatorRole)) {
      return jsonResponse2(500, { ok: false, error: `\u670D\u52A1\u7AEF\u89D2\u8272\u975E\u6CD5\uFF1A${operatorRole}` });
    }
    if (!authz.can(operatorRole, CONNECTOR_ACTION)) {
      return jsonResponse2(403, { ok: false, error: "\u6CA1\u6709\u8FDE\u63A5\u5668\u914D\u7F6E\u6743\u9650" });
    }
    if (request.method === "GET") {
      const url = new URL(request.url);
      if (url.searchParams.get("new") === "1") {
        const transport = url.searchParams.get("transport") ?? void 0;
        const { form, values } = connectors.createForm(transport);
        return jsonResponse2(200, { ok: true, form, values });
      }
      const slug = slugOf(request);
      if (slug === void 0) return jsonResponse2(400, { ok: false, error: "\u7F3A\u5C11 slug \u53C2\u6570" });
      const view = connectors.configOf(slug);
      if (view === void 0) return jsonResponse2(404, { ok: false, error: `\u8FDE\u63A5\u5668\u4E0D\u5B58\u5728\uFF1A${slug}` });
      return jsonResponse2(200, { ok: true, ...view });
    }
    if (request.method !== "POST") return jsonResponse2(405, { ok: false, error: "method-not-allowed" });
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse2(400, { ok: false, error: "\u8BF7\u6C42\u4F53\u4E0D\u662F\u5408\u6CD5 JSON" });
    }
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return jsonResponse2(400, { ok: false, error: "\u8BF7\u6C42\u4F53\u4E0D\u662F JSON \u5BF9\u8C61" });
    }
    const record2 = body;
    const op = typeof record2.op === "string" ? record2.op : "";
    if (op === "create") {
      const result = await connectors.create(record2);
      return jsonResponse2(result.ok ? 200 : 400, result);
    }
    if (op === "remove") {
      const slug = typeof record2.slug === "string" ? record2.slug : "";
      if (slug === "") return jsonResponse2(400, { ok: false, error: "\u7F3A\u5C11 slug" });
      const result = await connectors.remove(slug);
      return jsonResponse2(result.ok ? 200 : 400, result);
    }
    if (op === "update") {
      const slug = typeof record2.slug === "string" ? record2.slug : "";
      if (slug === "") return jsonResponse2(400, { ok: false, error: "\u7F3A\u5C11 slug" });
      const { op: _op, slug: _slug, ...values } = record2;
      const result = await connectors.update(slug, values);
      return jsonResponse2(result.ok ? 200 : 400, result);
    }
    if (op === "configure") {
      const id = typeof record2.id === "string" ? record2.id : "";
      if (id === "") return jsonResponse2(400, { ok: false, error: "\u7F3A\u5C11 id" });
      const { op: _op, id: _id, ...values } = record2;
      const result = await connectors.configure(id, values);
      return jsonResponse2(result.ok ? 200 : 400, result);
    }
    return jsonResponse2(400, { ok: false, error: `\u672A\u77E5 op\uFF1A${op}\uFF08\u5E94\u4E3A create / update / remove / configure\uFF09` });
  };
}

// apps/fom-client/plugins/office-console/connector-service.ts
import { join as join7 } from "node:path";

// apps/fom-client/plugins/office-catalog/local-catalog.ts
import { mkdirSync as mkdirSync4, readFileSync as readFileSync4, writeFileSync as writeFileSync4 } from "node:fs";
import { dirname } from "node:path";

// apps/fom-client/plugins/office-catalog/catalog.ts
var CATALOG_KINDS = ["skill", "expert", "connector"];
function freezeEntry(entry) {
  Object.freeze(entry.source);
  Object.freeze(entry.tags);
  return Object.freeze(entry);
}
function platformEntry(entry) {
  return freezeEntry({ ...entry, origin: "platform" });
}
var DEFAULT_CATALOG = Object.freeze([
  // —— 技能：来自 office-skills（自研）——
  platformEntry({
    id: "skill:meeting-minutes",
    kind: "skill",
    name: "\u4F1A\u8BAE\u7EAA\u8981\u5206\u53D1",
    description: "\u628A\u4F1A\u8BAE\u8BB0\u5F55/\u8F6C\u5F55\u6574\u7406\u6210\u7ED3\u6784\u5316\u7EAA\u8981\uFF08\u7ED3\u8BBA + \u5F85\u529E\u542B\u8D1F\u8D23\u4EBA\u4E0E\u671F\u9650\uFF09\uFF0C\u53EF\u53D1\u5E03\u4E3A\u98DE\u4E66\u4E91\u6587\u6863\u3002",
    version: "1.0.0",
    category: "\u529E\u516C\u534F\u4F5C",
    defaultEnabled: true,
    source: { kind: "skill-provider", ref: "office-skills:meeting-minutes" },
    tags: ["\u4F1A\u8BAE", "\u7EAA\u8981", "\u98DE\u4E66"]
  }),
  platformEntry({
    id: "skill:weekly-report",
    kind: "skill",
    name: "\u5468\u62A5\u6C47\u603B",
    description: "\u6C47\u603B\u4E00\u5468\u6570\u636E\uFF08\u591A\u7EF4\u8868\u683C / \u65E5\u5386 / \u5DE5\u4F5C\u533A\u6587\u4EF6\uFF09\u751F\u6210\u7ED3\u6784\u5316\u5468\u62A5\uFF0C\u53EF\u53D1\u5E03\u4E3A\u98DE\u4E66\u4E91\u6587\u6863\u3002",
    version: "1.0.0",
    category: "\u529E\u516C\u534F\u4F5C",
    defaultEnabled: true,
    source: { kind: "skill-provider", ref: "office-skills:weekly-report" },
    tags: ["\u5468\u62A5", "\u6C47\u603B"]
  }),
  // —— 技能：来自内核 skill-office（随平台默认挂载）——
  platformEntry({
    id: "skill:office-docx",
    kind: "skill",
    name: "Word \u6587\u6863",
    description: "\u751F\u6210\u4E0E\u68C0\u67E5 .docx\uFF08\u542B OOXML \u7ED3\u6784\u68C0\u67E5\uFF09\u3002",
    version: "0.2.1-alpha.1",
    category: "\u6587\u6863",
    defaultEnabled: true,
    source: { kind: "bundle", ref: "@deepseek-ai/dsh-skill-office" },
    tags: ["docx", "office"]
  }),
  platformEntry({
    id: "skill:office-pptx",
    kind: "skill",
    name: "\u5E7B\u706F\u7247",
    description: "\u751F\u6210\u4E0E\u68C0\u67E5 .pptx\u3002",
    version: "0.2.1-alpha.1",
    category: "\u6587\u6863",
    defaultEnabled: true,
    source: { kind: "bundle", ref: "@deepseek-ai/dsh-skill-office" },
    tags: ["pptx", "office"]
  }),
  platformEntry({
    id: "skill:office-xlsx",
    kind: "skill",
    name: "\u8868\u683C",
    description: "\u751F\u6210\u4E0E\u68C0\u67E5 .xlsx\u3002",
    version: "0.2.1-alpha.1",
    category: "\u6587\u6863",
    defaultEnabled: true,
    source: { kind: "bundle", ref: "@deepseek-ai/dsh-skill-office" },
    tags: ["xlsx", "office"]
  }),
  // —— 连接器：来自 office-feishu（自研）——
  platformEntry({
    id: "connector:feishu",
    kind: "connector",
    name: "\u98DE\u4E66",
    description: "\u63A5\u5165\u98DE\u4E66\uFF1A\u4E91\u6587\u6863\u8BFB\u5199\u3001\u591A\u7EF4\u8868\u683C\u3001\u65E5\u5386\uFF0C\u4EE5\u53CA\u5BA1\u6279\u5361\u7247\u6536\u53D1\u3002",
    version: "1.0.0",
    category: "\u63A5\u5165",
    defaultEnabled: true,
    source: { kind: "bundle", ref: "office-feishu" },
    tags: ["IM", "\u98DE\u4E66", "\u5BA1\u6279"]
  }),
  // —— 专家：本产品随包的「通用办公助手」（`office-experts` 在启动时注册，id `general-office`）——
  platformEntry({
    id: "expert:standard",
    kind: "expert",
    name: "\u901A\u7528\u529E\u516C\u52A9\u624B",
    description: "\u9ED8\u8BA4\u4E13\u5BB6\uFF1A\u9762\u5411\u65E5\u5E38\u529E\u516C\u573A\u666F\u7684\u901A\u7528 agent \u7EC4\u5408\u3002",
    version: "0.2.1-alpha.1",
    category: "\u4E13\u5BB6",
    defaultEnabled: true,
    source: { kind: "agent-preset", ref: "general-office" },
    tags: ["\u9ED8\u8BA4"]
  })
]);

// apps/fom-client/plugins/office-catalog/local-catalog.ts
var LOCAL_CATALOG_FILE = "catalog.local.json";
var LOCAL_CATALOG_SCHEMA = 1;
var SOURCE_KINDS = ["bundle", "skill-provider", "mcp", "agent-preset"];
function asRecord4(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
}
function str(value) {
  return typeof value === "string" ? value : void 0;
}
function parseEntry(value) {
  const r = asRecord4(value);
  if (r === void 0) return "\u975E\u5BF9\u8C61";
  const id = str(r.id);
  const kind = str(r.kind);
  const name2 = str(r.name);
  if (id === void 0 || id === "") return "\u7F3A id";
  if (kind === void 0 || !CATALOG_KINDS.includes(kind)) return `kind \u975E\u6CD5\uFF1A${String(r.kind)}`;
  if (!id.startsWith(`${kind}:`)) return `id \u524D\u7F00\u4E0E kind \u4E0D\u7B26\uFF1A${id}`;
  if (name2 === void 0 || name2 === "") return "\u7F3A name";
  const source = asRecord4(r.source);
  const sourceKind = str(source?.kind);
  const tags = Array.isArray(r.tags) ? r.tags.filter((t) => typeof t === "string") : [];
  const spec = asRecord4(r.spec);
  return {
    id,
    kind,
    name: name2,
    description: str(r.description) ?? "",
    version: str(r.version) ?? "0.0.0",
    category: str(r.category) ?? "\u672C\u5730",
    origin: "local",
    defaultEnabled: r.defaultEnabled === true,
    source: {
      kind: sourceKind !== void 0 && SOURCE_KINDS.includes(sourceKind) ? sourceKind : "bundle",
      ref: str(source?.ref) ?? id
    },
    tags,
    // spec 只在真是对象时才落（避免把 null/数组/字符串写进条目）；缺省不设该键
    ...spec === void 0 ? {} : { spec }
  };
}
function parseLocalCatalog(value) {
  const problems = [];
  const entries = [];
  const root = asRecord4(value);
  if (root === void 0) return { entries, problems: ["\u672C\u5730\u76EE\u5F55\u4E0D\u662F\u5BF9\u8C61"] };
  if (root.schemaVersion !== LOCAL_CATALOG_SCHEMA) problems.push(`\u672C\u5730\u76EE\u5F55 schemaVersion \u975E ${LOCAL_CATALOG_SCHEMA}\uFF08\u5FFD\u7565\uFF09`);
  const raw = root.entries;
  if (!Array.isArray(raw)) return { entries, problems: [...problems, "\u672C\u5730\u76EE\u5F55 entries \u975E\u6570\u7EC4"] };
  for (const [index, item] of raw.entries()) {
    const parsed = parseEntry(item);
    if (typeof parsed === "string") problems.push(`\u7B2C ${index} \u6761\uFF1A${parsed}`);
    else entries.push(parsed);
  }
  return { entries, problems };
}
function readLocalCatalog(path) {
  let text;
  try {
    text = readFileSync4(path, "utf8");
  } catch {
    return [];
  }
  try {
    return parseLocalCatalog(JSON.parse(text)).entries;
  } catch {
    return [];
  }
}
function writeLocalCatalog(path, entries) {
  mkdirSync4(dirname(path), { recursive: true });
  const body = entries.map((entry) => ({ ...entry, origin: "local" }));
  writeFileSync4(path, `${JSON.stringify({ schemaVersion: LOCAL_CATALOG_SCHEMA, entries: body }, void 0, 2)}
`);
}

// apps/fom-client/plugins/office-console/connector-form.ts
function defaultsOf(form) {
  const out = {};
  for (const field of form) {
    if (field.default !== void 0) out[field.key] = field.default;
  }
  return out;
}
function isEmptyValue(value) {
  if (value === void 0 || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
}
function missingRequired(form, values) {
  const out = [];
  for (const field of form) {
    if (field.required !== true || field.type === "boolean" || field.type === "select") continue;
    if (isEmptyValue(values[field.key])) out.push(field.label);
  }
  return out;
}
function splitFormValues(form, values) {
  const config = {};
  const secrets = [];
  for (const field of form) {
    const raw = values[field.key];
    if (field.type === "boolean") {
      config[field.key] = raw === true;
      continue;
    }
    if (field.type === "list") {
      const items = Array.isArray(raw) ? raw.filter((item) => typeof item === "string").map((item) => item.trim()).filter((item) => item !== "") : typeof raw === "string" ? raw.split(/\r?\n/u).map((line) => line.trim()).filter((line) => line !== "") : [];
      if (items.length > 0 || field.required === true) config[field.key] = items;
      continue;
    }
    if (field.type === "keyvalue") {
      const pairs = {};
      if (typeof raw === "object" && raw !== null && !Array.isArray(raw)) {
        for (const [key, value] of Object.entries(raw)) {
          if (key.trim() === "") continue;
          if (typeof value !== "string") continue;
          pairs[key.trim()] = value.trim();
        }
      }
      if (Object.keys(pairs).length > 0 || field.required === true) config[field.key] = pairs;
      continue;
    }
    const text = typeof raw === "string" ? raw.trim() : "";
    if (field.storeAs !== void 0 && field.storeAs !== "") {
      if (text !== "") secrets.push({ ref: field.storeAs, value: text });
      continue;
    }
    if (text === "" && field.required !== true && field.type !== "select") continue;
    config[field.key] = text;
  }
  return { config, secrets };
}

// apps/fom-client/plugins/office-console/connector-bundle.ts
import { existsSync as existsSync4, mkdirSync as mkdirSync5, readFileSync as readFileSync5, rmSync as rmSync4, writeFileSync as writeFileSync5 } from "node:fs";
import { homedir } from "node:os";
import { join as join4 } from "node:path";

// apps/fom-client/plugins/office-console/mcp-form.ts
function connectorDisplayFields(options = {}) {
  const fields = [];
  if (options.includeSlug === true) {
    fields.push({
      key: "slug",
      label: "\u6807\u8BC6\uFF08\u76EE\u5F55\u540D / \u5305\u540D\uFF09",
      type: "text",
      required: true,
      placeholder: "my-mcp",
      hint: "\u5C0F\u5199\u5B57\u6BCD/\u6570\u5B57\u5F00\u5934\uFF0C\u53EA\u5141\u8BB8 . _ -\uFF1B\u521B\u5EFA\u540E\u4E0D\u53EF\u6539"
    });
  }
  fields.push({ key: "name", label: "\u540D\u79F0", type: "text", required: true, placeholder: "\u4F8B\uFF1A\u516C\u53F8\u6587\u6863 MCP" });
  fields.push({ key: "description", label: "\u4E00\u53E5\u8BDD\u8BF4\u660E\uFF08\u53EF\u9009\uFF09", type: "text", placeholder: "\u5B83\u63D0\u4F9B\u4EC0\u4E48\u80FD\u529B" });
  return fields;
}
var SERVER_NAME_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;
var MCP_TRANSPORTS = ["stdio", "streamable-http"];
var DEFAULT_TOOL_CALL_TIMEOUT_MS = 6e4;
function isValidServerName(name2) {
  return SERVER_NAME_PATTERN.test(name2);
}
function serverNameProblem(name2) {
  if (name2 === "") return "\u8BF7\u586B\u5199\u670D\u52A1\u540D";
  if (name2.length > 32) return "\u670D\u52A1\u540D\u6700\u957F 32 \u5B57\u7B26";
  if (!isValidServerName(name2)) return "\u670D\u52A1\u540D\u53EA\u80FD\u7528\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\u4E0E\u8FDE\u5B57\u7B26\uFF08\u5B83\u662F\u5DE5\u5177\u540D\u524D\u7F00 mcp__<\u670D\u52A1\u540D>__<\u5DE5\u5177>\uFF09";
  return void 0;
}
function transportField() {
  return {
    key: "transport",
    label: "\u4F20\u8F93\u7C7B\u578B",
    type: "select",
    required: true,
    options: [
      { value: "stdio", label: "stdio\uFF08\u672C\u5730\u547D\u4EE4\uFF09" },
      { value: "streamable-http", label: "streamable-http\uFF08HTTP \u670D\u52A1\uFF09" }
    ],
    hint: "\u51B3\u5B9A\u540E\u9762\u51FA\u73B0\u54EA\u4E9B\u5B57\u6BB5\uFF1B\u5E73\u53F0\u4E0B\u53D1\u7684\u8FDE\u63A5\u5668\u6309\u76EE\u5F55\u58F0\u660E\uFF0C\u4E0D\u53EF\u6539"
  };
}
function timeoutField() {
  return {
    key: "toolCallTimeoutMs",
    label: "\u5355\u6B21\u8C03\u7528\u8D85\u65F6\uFF08\u6BEB\u79D2\uFF0C\u53EF\u9009\uFF09",
    type: "text",
    default: String(DEFAULT_TOOL_CALL_TIMEOUT_MS),
    hint: "\u7559\u7A7A\u7528\u9ED8\u8BA4 60000\uFF1B\u6CA1\u6709 1000 \u4E0B\u9650\uFF08\u90A3\u662F\u522B\u7684\u4EA7\u54C1\u7684\u89C4\u5219\uFF09"
  };
}
function serverNameField(required) {
  return {
    key: "serverName",
    label: "\u670D\u52A1\u540D",
    type: "text",
    required,
    placeholder: "github-search",
    hint: "\u53EA\u80FD\u7528\u5B57\u6BCD\u6570\u5B57 _- \uFF0C\u6700\u957F 32\uFF1B\u5B83\u51B3\u5B9A\u5DE5\u5177\u540D\u524D\u7F00 mcp__<\u670D\u52A1\u540D>__<\u5DE5\u5177>\uFF0C\u540C\u673A\u4E0D\u53EF\u91CD\u540D"
  };
}
function mcpConfigForm(transport, options = {}) {
  const fields = [];
  if (options.includeTransport === true) fields.push(transportField());
  fields.push(serverNameField(true));
  if (transport === "stdio") {
    fields.push({
      key: "command",
      label: "\u547D\u4EE4",
      type: "text",
      required: true,
      placeholder: "npx",
      hint: "\u542F\u52A8 MCP server \u7684\u53EF\u6267\u884C\u6587\u4EF6\uFF0C\u4F8B\u5982 npx / python / node"
    });
    fields.push({
      key: "args",
      label: "\u53C2\u6570\uFF08\u6BCF\u884C\u4E00\u4E2A\uFF09",
      type: "list",
      hint: "\u4F8B\u5982 -y \u4E0E @modelcontextprotocol/server-everything \u5404\u5360\u4E00\u884C"
    });
    fields.push({
      key: "env",
      label: "\u73AF\u5883\u53D8\u91CF",
      type: "keyvalue",
      secretValues: true,
      hint: "\u952E\u503C\u5BF9\uFF1B\u503C\u4F1A\u5199\u8FDB\u672C\u673A patch \u6587\u4EF6\uFF0C\u654F\u611F\u503C\u8BF7\u6539\u7528 JSON \u6A21\u5F0F\u5199 !!js process.env.<\u53D8\u91CF\u540D>"
    });
    fields.push({
      key: "cwd",
      label: "\u5DE5\u4F5C\u76EE\u5F55\uFF08\u53EF\u9009\uFF09",
      type: "text",
      placeholder: "D:\\tools\\my-mcp",
      hint: "\u53EA\u63A5\u53D7\u7EDD\u5BF9\u8DEF\u5F84\uFF1B\u7559\u7A7A\u7528\u5F53\u524D\u5DE5\u4F5C\u76EE\u5F55"
    });
    fields.push(timeoutField());
    return fields;
  }
  if (transport === "streamable-http") {
    fields.push({
      key: "url",
      label: "\u670D\u52A1\u5730\u5740",
      type: "text",
      required: true,
      placeholder: "https://example.com/mcp",
      hint: "\u652F\u6301 HTTP \u6216 HTTPS\uFF1B\u4E0D\u8981\u5728 URL \u4E2D\u653E token \u6216\u5BC6\u7801"
    });
    fields.push({
      key: "headers",
      label: "\u8BF7\u6C42\u5934",
      type: "keyvalue",
      secretValues: true,
      hint: "\u952E\u503C\u5BF9\uFF1B\u503C\u4F1A\u5199\u8FDB\u672C\u673A patch \u6587\u4EF6\uFF0C\u654F\u611F\u503C\u8BF7\u6539\u7528 JSON \u6A21\u5F0F\u5199 !!js process.env.<\u53D8\u91CF\u540D>"
    });
    fields.push(timeoutField());
    return fields;
  }
  fields.push(timeoutField());
  return fields;
}
function transportOfSpec(spec) {
  const value = spec?.transport;
  return typeof value === "string" && value !== "" ? value : void 0;
}

// apps/fom-client/plugins/office-console/connector-bundle.ts
var CONNECTORS_DIR = "connectors";
var LOCAL_SCOPE = "@local";
var MCP_CLIENT_PLUGIN = "@deepseek-ai/dsh-mcp-client";
var NUMERIC_KEYS = ["toolCallTimeoutMs", "maxInstructionBytes"];
function connectorsRoot(home) {
  const base = home ?? (process.env.DSH_HOME !== void 0 && process.env.DSH_HOME !== "" ? process.env.DSH_HOME : join4(homedir(), ".dsh"));
  return join4(base, "office", CONNECTORS_DIR);
}
function connectorDir(root, slug) {
  return join4(root, slug);
}
function isValidConnectorSlug(slug) {
  return isValidSkillSlug(slug);
}
function yamlScalar(value) {
  const needsQuote = value === "" || /^[-+]?\d+(\.\d+)?$/u.test(value) || /^(true|false|yes|no|on|off|null|~)$/iu.test(value) || /^\s|\s$/u.test(value) || /:\s|\s#|:$/u.test(value) || /[,\{}\[\]]/u.test(value) || /^[-?!&*|>%@`"']/u.test(value);
  if (!needsQuote) return value;
  return `'${value.replace(/'/gu, "''")}'`;
}
function yamlValue(key, value) {
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "true" : "false";
  if (Array.isArray(value)) {
    const items = value.filter((item) => typeof item === "string");
    if (items.length === 0) return "[]";
    return `[${items.map((item) => yamlScalar(item)).join(", ")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const pairs = Object.entries(value).filter(([, v]) => typeof v === "string").map(([k, v]) => `${k}: ${yamlScalar(v)}`);
    return pairs.length === 0 ? "{}" : `{${pairs.join(", ")}}`;
  }
  const text = typeof value === "string" ? value : String(value);
  return NUMERIC_KEYS.includes(key) && /^\d+$/u.test(text) ? text : yamlScalar(text);
}
function renderBundlePatch(spec) {
  const config = {
    serverName: spec.serverName,
    transport: spec.transport,
    ...spec.config
  };
  const lines = [
    "- insert:",
    `    - id: ${spec.slug}`,
    `      name: '${MCP_CLIENT_PLUGIN}'`,
    "      config:"
  ];
  for (const [key, value] of Object.entries(config)) {
    if (value === void 0) continue;
    lines.push(`        ${key}: ${yamlValue(key, value)}`);
  }
  return `${lines.join("\n")}
`;
}
function renderBundlePackageJson(slug) {
  return `${JSON.stringify({
    name: `${LOCAL_SCOPE}/${slug}`,
    version: "1.0.0",
    private: true,
    type: "module",
    exports: { "./locale/*.json": "./locale/*.json" },
    files: ["cordis.patch.yml", "locale/*.json"],
    dsh: { bundle: { patch: "./cordis.patch.yml" } }
  }, void 0, 2)}
`;
}
function renderLocaleEn(name2) {
  return `${JSON.stringify({ name: name2 }, void 0, 2)}
`;
}
function writeConnectorBundle(root, spec) {
  if (!isValidConnectorSlug(spec.slug)) throw new Error(`\u975E\u6CD5\u8FDE\u63A5\u5668 slug\uFF1A${spec.slug}`);
  if (!MCP_TRANSPORTS.includes(spec.transport)) {
    throw new Error(`\u4E0D\u652F\u6301\u7684\u4F20\u8F93\u7C7B\u578B\uFF1A${spec.transport}\uFF08\u5185\u6838\u53EA\u8BA4 ${MCP_TRANSPORTS.join(" / ")}\uFF09`);
  }
  const dir = connectorDir(root, spec.slug);
  mkdirSync5(join4(dir, "locale"), { recursive: true });
  const configPath = join4(dir, "config.json");
  const patchPath = join4(dir, "cordis.patch.yml");
  const body = {
    slug: spec.slug,
    name: spec.name,
    description: spec.description,
    serverName: spec.serverName,
    transport: spec.transport,
    ...spec.config
  };
  writeFileSync5(configPath, `${JSON.stringify(body, void 0, 2)}
`);
  writeFileSync5(patchPath, renderBundlePatch(spec));
  writeFileSync5(join4(dir, "package.json"), renderBundlePackageJson(spec.slug));
  writeFileSync5(join4(dir, "locale", "en.json"), renderLocaleEn(spec.name));
  return { dir, config: configPath, patch: patchPath };
}
function removeConnectorBundle(root, slug) {
  const dir = connectorDir(root, slug);
  if (!existsSync4(dir)) return false;
  rmSync4(dir, { recursive: true, force: true });
  return true;
}
function readConnectorConfig(root, slug) {
  try {
    const parsed = JSON.parse(readFileSync5(join4(connectorDir(root, slug), "config.json"), "utf8"));
    const { slug: s, name: name2, description, serverName, transport, ...rest } = parsed;
    if (typeof s !== "string" || typeof serverName !== "string" || typeof transport !== "string") return void 0;
    return {
      slug: s,
      name: typeof name2 === "string" ? name2 : s,
      description: typeof description === "string" ? description : "",
      serverName,
      transport,
      config: rest
    };
  } catch {
    return void 0;
  }
}
function localConnectorEntry(spec) {
  return {
    id: `connector:${spec.slug}`,
    kind: "connector",
    name: spec.name,
    description: spec.description,
    version: "0.1.0",
    category: "\u81EA\u5EFA",
    origin: "local",
    defaultEnabled: true,
    source: { kind: "mcp", ref: spec.slug },
    tags: [],
    spec: { transport: spec.transport, serverName: spec.serverName }
  };
}

// apps/fom-client/plugins/office-console/persist.ts
import { mkdirSync as mkdirSync6, readFileSync as readFileSync6, writeFileSync as writeFileSync6 } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { dirname as dirname2, join as join5 } from "node:path";
function readJsonFile(path) {
  try {
    return JSON.parse(readFileSync6(path, "utf8"));
  } catch {
    return void 0;
  }
}
function writeJsonFile(path, value) {
  mkdirSync6(dirname2(path), { recursive: true });
  writeFileSync6(path, `${JSON.stringify(value, void 0, 2)}
`);
}
function resolveDshHome() {
  const home = process.env.DSH_HOME;
  return home !== void 0 && home !== "" ? home : join5(homedir2(), ".dsh");
}
function consoleStateDir(home = resolveDshHome()) {
  return join5(home, "office");
}

// apps/fom-client/plugins/office-console/profile-patch.ts
import { existsSync as existsSync5, mkdirSync as mkdirSync7, readFileSync as readFileSync7, writeFileSync as writeFileSync7 } from "node:fs";
import { dirname as dirname3, join as join6 } from "node:path";
function yamlScalar2(value) {
  const needsQuote = value === "" || /^[-+]?\d+(\.\d+)?$/u.test(value) || /^(true|false|yes|no|on|off|null|~)$/iu.test(value) || /^\s|\s$/u.test(value) || /:\s|\s#|:$/u.test(value) || /[,\{}\[\]]/u.test(value) || /^[-?!&*|>%@`"']/u.test(value);
  if (!needsQuote) return value;
  return `'${value.replace(/'/gu, "''")}'`;
}
function yamlValue2(key, value) {
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "true" : "false";
  if (Array.isArray(value)) {
    const items = value.filter((item) => typeof item === "string");
    return items.length === 0 ? "[]" : `[${items.map(yamlScalar2).join(", ")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const pairs = Object.entries(value).filter(([, v]) => typeof v === "string").map(([k, v]) => `${k}: ${yamlScalar2(v)}`);
    return pairs.length === 0 ? "{}" : `{${pairs.join(", ")}}`;
  }
  const text = typeof value === "string" ? value : String(value);
  return /^\d+$/u.test(text) && (key === "toolCallTimeoutMs" || key === "maxInstructionBytes") ? text : yamlScalar2(text);
}
function renderPatchEntry(id, name2, config) {
  const lines = [`- id: ${id}`, `  name: '${name2}'`, "  config:"];
  for (const [key, value] of Object.entries(config)) {
    if (value === void 0) continue;
    lines.push(`    ${key}: ${yamlValue2(key, value)}`);
  }
  return `${lines.join("\n")}
`;
}
function findEntrySpan(text, id) {
  const lines = text.split("\n");
  let start = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    const m = /^- id:\s*'?([^'\s]+)'?\s*$/u.exec(line);
    if (m === null) continue;
    if (start >= 0) return { start, end: i };
    if (m[1] === id) start = i;
  }
  return start >= 0 ? { start, end: lines.length } : void 0;
}
function countEntries(text) {
  return text.split("\n").filter((line) => /^- id:\s*'?[^'\s]+'?\s*$/u.test(line)).length;
}
function upsertPatchEntry(text, id, entry) {
  const before = countEntries(text);
  const span = findEntrySpan(text, id);
  const lines = text.split("\n");
  let next;
  if (span === void 0) {
    const trimmed = text.replace(/\s+$/u, "");
    next = trimmed === "" ? [entry.trimEnd()] : [`${trimmed}`, "", entry.trimEnd(), ""];
  } else {
    const entryLines = entry.trimEnd().split("\n");
    next = [...lines.slice(0, span.start), ...entryLines, ...lines.slice(span.end)];
  }
  const result = next.join("\n");
  if (countEntries(result) < before) {
    throw new Error(`patch \u624B\u672F\u5F02\u5E38\uFF1A\u6761\u76EE\u6570 ${before} \u2192 ${countEntries(result)}\uFF08\u7591\u4F3C\u8BEF\u5224\u8FB9\u754C\uFF0C\u5DF2\u653E\u5F03\u5199\u5165\uFF09`);
  }
  return result;
}
function profilePatchPath(home, profile = "desktop") {
  return join6(home, "profiles", profile, "cordis.patch.yml");
}
function readProfilePatch(path) {
  if (!existsSync5(path)) return "";
  return readFileSync7(path, "utf8");
}
function writeProfilePatch(path, text) {
  mkdirSync7(dirname3(path), { recursive: true });
  writeFileSync7(path, text);
}

// apps/fom-client/plugins/office-feishu/config-form.ts
var configForm = [
  {
    key: "feishuAppId",
    label: "App ID",
    type: "text",
    required: true,
    placeholder: "cli_xxxxxxxxxxxxxxxx",
    hint: "\u98DE\u4E66\u5F00\u653E\u5E73\u53F0 \u2192 \u5E94\u7528\u8BE6\u60C5 \u2192 \u51ED\u8BC1\u4E0E\u57FA\u7840\u4FE1\u606F"
  },
  {
    key: "feishuAppSecret",
    label: "App Secret",
    type: "secret",
    required: true,
    storeAs: "FOM_FEISHU_APP_SECRET",
    hint: "\u540C\u4E0A\uFF1B\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u51ED\u636E\u5E93\uFF0C\u914D\u7F6E\u6587\u4EF6\u91CC\u53EA\u7559\u5F15\u7528\u540D"
  },
  {
    key: "readOnly",
    label: "\u53EA\u8BFB\u6A21\u5F0F",
    type: "boolean",
    default: false,
    hint: "\u5F00\u542F\u540E\u53EA\u6CE8\u518C\u8BFB\u5DE5\u5177\uFF08\u6587\u6863 / \u591A\u7EF4\u8868\u683C / \u65E5\u5386\uFF09\uFF0C\u5199\u5DE5\u5177\u4E0D\u6CE8\u518C"
  },
  {
    key: "baseUrl",
    label: "\u4F20\u8F93\u57FA\u5740",
    type: "text",
    default: "https://open.feishu.cn",
    hint: "\u6D4B\u8BD5\u6216\u81EA\u5EFA\u4EE3\u7406\u624D\u9700\u8981\u6539\uFF1B\u4E00\u822C\u4FDD\u6301\u9ED8\u8BA4"
  }
];

// apps/fom-client/plugins/office-console/connector-service.ts
function bundleName(slug) {
  return `@local/${slug}`;
}
function indexPath(home) {
  return join7(consoleStateDir(home ?? resolveDshHome()), LOCAL_CATALOG_FILE);
}
var PLUGIN_FORMS = {
  "connector:feishu": configForm
};
function readPatchEntryConfig(text, id) {
  const span = findEntrySpan(text, id);
  if (span === void 0) return void 0;
  const lines = text.split("\n").slice(span.start, span.end);
  const config = {};
  let inConfig = false;
  for (const line of lines) {
    if (/^ {2}config:\s*$/u.test(line)) {
      inConfig = true;
      continue;
    }
    if (!inConfig) continue;
    if (/^ {2}\S/u.test(line) && !/^ {4}\S/u.test(line)) break;
    const m = /^ {4}(\S+):\s*(.*)$/u.exec(line);
    if (m === null) continue;
    const value = (m[2] ?? "").trim();
    if (value === "" || value === "''") {
      config[m[1]] = "";
      continue;
    }
    if (value === "true") {
      config[m[1]] = true;
      continue;
    }
    if (value === "false") {
      config[m[1]] = false;
      continue;
    }
    if (/^-?\d+(\.\d+)?$/u.test(value)) {
      config[m[1]] = Number(value);
      continue;
    }
    config[m[1]] = value.replace(/^'|'$/gu, "").replace(/''/gu, "'");
  }
  return config;
}
function createConnectorService(deps = {}) {
  const root = connectorsRoot(deps.home);
  const upsertIndex = (entry) => {
    const path = indexPath(deps.home);
    const current = readLocalCatalog(path).filter((item) => item.id !== entry.id);
    writeLocalCatalog(path, [...current, entry]);
  };
  const dropIndex = (id) => {
    const path = indexPath(deps.home);
    const current = readLocalCatalog(path);
    if (!current.some((item) => item.id === id)) return;
    writeLocalCatalog(path, current.filter((item) => item.id !== id));
  };
  return {
    async create(input) {
      const slug = String(input.slug ?? "").trim();
      if (!isValidSkillSlug(slug)) {
        return { ok: false, error: `\u975E\u6CD5\u8FDE\u63A5\u5668 slug\uFF1A${String(input.slug ?? "")}\uFF08\u5C0F\u5199\u5B57\u6BCD\u6570\u5B57\u5F00\u5934\uFF0C\u53EA\u5141\u8BB8 . _ -\uFF09` };
      }
      const transport = typeof input.transport === "string" ? input.transport.trim() : "";
      if (transport === "") return { ok: false, error: "\u8BF7\u9009\u62E9\u4F20\u8F93\u7C7B\u578B" };
      const form = mcpConfigForm(transport);
      const missing = missingRequired(form, input);
      if (missing.length > 0) return { ok: false, error: `\u8BF7\u586B\u5199\uFF1A${missing.join("\u3001")}`, missing };
      const serverName = typeof input.serverName === "string" ? input.serverName.trim() : "";
      const problem = serverNameProblem(serverName);
      if (problem !== void 0) return { ok: false, error: problem };
      const name2 = String(input.name ?? "").trim();
      const description = String(input.description ?? "").trim();
      if (name2 === "") return { ok: false, error: "\u8BF7\u586B\u5199\u8FDE\u63A5\u5668\u540D\u79F0" };
      const { config: split } = splitFormValues(form, input);
      const config = { ...split };
      for (const key of ["slug", "name", "description"]) delete config[key];
      const spec = {
        slug,
        name: name2,
        description,
        serverName,
        transport,
        config: { ...config, transport }
      };
      try {
        writeConnectorBundle(root, spec);
        upsertIndex(localConnectorEntry(spec));
      } catch (error) {
        return { ok: false, error: `\u5199\u5165\u672C\u5730\u8FDE\u63A5\u5668\u5931\u8D25\uFF1A${String(error?.message ?? error)}` };
      }
      if (deps.installer === void 0) {
        return { ok: true, slug, dryRun: true };
      }
      try {
        const installed = await deps.installer.installBundle(connectorDir(root, slug));
        return { ok: true, slug, dryRun: false, installed };
      } catch (error) {
        return {
          ok: false,
          slug,
          error: `\u672C\u5730\u6587\u4EF6\u5DF2\u5199\u597D\uFF0C\u4F46\u5B89\u88C5\u5931\u8D25\uFF1A${String(error?.message ?? error)}`
        };
      }
    },
    async update(slug, values) {
      const clean = slug.trim();
      if (!isValidSkillSlug(clean)) return { ok: false, error: `\u975E\u6CD5\u8FDE\u63A5\u5668 slug\uFF1A${slug}` };
      const existing = readConnectorConfig(root, clean);
      if (existing === void 0) return { ok: false, error: `\u8FDE\u63A5\u5668\u4E0D\u5B58\u5728\uFF1A${clean}\uFF08\u53EA\u80FD\u6539\u7528\u6237\u81EA\u5EFA MCP\uFF09` };
      const transport = typeof values.transport === "string" && values.transport.trim() !== "" ? values.transport.trim() : existing.transport;
      const form = mcpConfigForm(transport);
      const merged = { ...values };
      const masked = (v) => v === "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" || typeof v === "object" && v !== null && !Array.isArray(v) && Object.values(v).every((item) => item === "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022");
      for (const field of form) {
        if (field.secretValues !== true && field.type !== "secret") continue;
        if (masked(merged[field.key])) merged[field.key] = existing.config[field.key];
      }
      const missing = missingRequired(form, merged);
      if (missing.length > 0) return { ok: false, error: `\u8BF7\u586B\u5199\uFF1A${missing.join("\u3001")}`, missing };
      const serverName = typeof merged.serverName === "string" ? merged.serverName.trim() : "";
      const problem = serverNameProblem(serverName);
      if (problem !== void 0) return { ok: false, error: problem };
      const name2 = String(merged.name ?? "").trim();
      const description = String(merged.description ?? "").trim();
      if (name2 === "") return { ok: false, error: "\u8BF7\u586B\u5199\u8FDE\u63A5\u5668\u540D\u79F0" };
      const { config: split } = splitFormValues(form, merged);
      const config = { ...split };
      for (const key of ["slug", "name", "description"]) delete config[key];
      const spec = {
        slug: clean,
        name: name2,
        description,
        serverName,
        transport,
        config: { ...config, transport }
      };
      try {
        writeConnectorBundle(root, spec);
        upsertIndex(localConnectorEntry(spec));
      } catch (error) {
        return { ok: false, error: `\u5199\u5165\u672C\u5730\u8FDE\u63A5\u5668\u5931\u8D25\uFF1A${String(error?.message ?? error)}` };
      }
      if (deps.installer === void 0) return { ok: true, slug: clean, dryRun: true };
      try {
        await deps.installer.installBundle(connectorDir(root, clean));
        return { ok: true, slug: clean, dryRun: false, reloaded: true };
      } catch (error) {
        return { ok: false, slug: clean, error: `\u5DF2\u4FDD\u5B58\uFF0C\u4F46\u91CD\u65B0\u52A0\u8F7D\u5931\u8D25\uFF1A${String(error?.message ?? error)}\uFF08\u53EF\u5148\u5378\u8F7D\u518D\u5B89\u88C5\uFF09` };
      }
    },
    async remove(slug) {
      const clean = slug.trim();
      if (!isValidSkillSlug(clean)) return { ok: false, error: `\u975E\u6CD5\u8FDE\u63A5\u5668 slug\uFF1A${slug}` };
      const existed = readConnectorConfig(root, clean) !== void 0;
      if (deps.installer === void 0) {
        removeConnectorBundle(root, clean);
        dropIndex(`connector:${clean}`);
        return { ok: true, slug: clean, dryRun: true, removed: existed };
      }
      try {
        await deps.installer.removeBundle(bundleName(clean));
      } catch (error) {
        return { ok: false, slug: clean, error: `\u5378\u8F7D\u5931\u8D25\uFF1A${String(error?.message ?? error)}` };
      }
      removeConnectorBundle(root, clean);
      dropIndex(`connector:${clean}`);
      return { ok: true, slug: clean, dryRun: false, removed: existed };
    },
    configOf(slug) {
      const clean = slug.trim();
      const spec = readConnectorConfig(root, clean);
      if (spec !== void 0) {
        const form = [...connectorDisplayFields(), ...mcpConfigForm(transportOfSpec({ transport: spec.transport }))];
        const values2 = {
          ...defaultsOf(form),
          ...spec.config,
          slug: spec.slug,
          name: spec.name,
          description: spec.description,
          serverName: spec.serverName,
          transport: spec.transport
        };
        for (const field of form) {
          if (field.secretValues !== true) continue;
          const current2 = values2[field.key];
          if (typeof current2 === "object" && current2 !== null && !Array.isArray(current2)) {
            const keys = Object.keys(current2);
            values2[field.key] = keys.length === 0 ? {} : Object.fromEntries(keys.map((k) => [k, "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"]));
          }
        }
        return { slug: clean, form, values: values2, installed: deps.installer !== void 0 };
      }
      const pluginForm = PLUGIN_FORMS[clean];
      if (pluginForm === void 0) return void 0;
      const patchText = readProfilePatch(profilePatchPath(deps.home ?? resolveDshHome(), deps.profile));
      const entryId = clean.replace(/^connector:/u, "");
      const current = readPatchEntryConfig(patchText, entryId) ?? {};
      const values = { ...defaultsOf(pluginForm), ...current };
      for (const field of pluginForm) {
        if (field.storeAs === void 0 || field.storeAs === "") continue;
        values[field.key] = deps.credentials !== void 0 ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : "";
      }
      return { slug: clean, form: pluginForm, values, installed: true };
    },
    async configure(id, values) {
      const clean = id.trim();
      const form = PLUGIN_FORMS[clean];
      if (form === void 0) {
        return { ok: false, error: `\u8BE5\u8FDE\u63A5\u5668\u4E0D\u652F\u6301\u914D\u7F6E\uFF1A${id}\uFF08\u5F53\u524D\u53EA\u6709 ${Object.keys(PLUGIN_FORMS).join("\u3001")}\uFF09` };
      }
      const missing = missingRequired(form, values);
      if (missing.length > 0) return { ok: false, error: `\u8BF7\u586B\u5199\uFF1A${missing.join("\u3001")}`, missing };
      const { config, secrets } = splitFormValues(form, values);
      const entryId = clean.replace(/^connector:/u, "");
      const pluginName = entryId === "feishu" ? "@office/feishu" : `@office/${entryId}`;
      const written = [];
      if (deps.credentials !== void 0) {
        for (const secret of secrets) {
          try {
            await deps.credentials.set(secret.ref, secret.value);
            written.push(secret.ref);
          } catch (error) {
            return { ok: false, error: `\u5199\u5165\u51ED\u636E\u5E93\u5931\u8D25\uFF08${secret.ref}\uFF09\uFF1A${String(error?.message ?? error)}` };
          }
        }
      } else if (secrets.length > 0) {
        return {
          ok: false,
          error: "\u672C\u673A\u672A\u63D0\u4F9B\u51ED\u636E\u5E93\u5199\u5165\u53E3\uFF0CApp Secret \u65E0\u6CD5\u5B89\u5168\u4FDD\u5B58\uFF1B\u8BF7\u6539\u7528 JSON \u6A21\u5F0F\u5199 !!js process.env.<\u53D8\u91CF\u540D>"
        };
      }
      try {
        const path = profilePatchPath(deps.home ?? resolveDshHome(), deps.profile);
        const next = upsertPatchEntry(readProfilePatch(path), entryId, renderPatchEntry(entryId, pluginName, config));
        writeProfilePatch(path, next);
      } catch (error) {
        return { ok: false, error: `\u5199\u5165 profile patch \u5931\u8D25\uFF1A${String(error?.message ?? error)}` };
      }
      return { ok: true, id: clean, secretsWritten: written, restartRequired: true };
    },
    createForm(transport) {
      const form = [...connectorDisplayFields({ includeSlug: true }), ...mcpConfigForm(transport, { includeTransport: true })];
      return { form, values: defaultsOf(form) };
    },
    list() {
      const entries = readLocalCatalog(indexPath(deps.home)).filter((item) => item.kind === "connector");
      return entries.map((entry) => readConnectorConfig(root, entry.id.replace(/^connector:/u, ""))).filter((spec) => spec !== void 0);
    }
  };
}

// apps/fom-client/plugins/office-console/connector-probe.ts
import { spawn } from "node:child_process";
function toolsOf(message) {
  const tools = message.result?.tools;
  if (!Array.isArray(tools)) return void 0;
  return tools.map((tool) => typeof tool.name === "string" ? tool.name : "").filter((name2) => name2 !== "");
}
async function probeStdio(spec, timeoutMs) {
  const started = Date.now();
  const config = spec.config;
  const command = typeof config.command === "string" ? config.command.trim() : "";
  if (command === "") return { ok: false, transport: spec.transport, error: "\u7F3A\u5C11\u542F\u52A8\u547D\u4EE4\uFF08command\uFF09", ms: 0 };
  const args = Array.isArray(config.args) ? config.args.filter((arg) => typeof arg === "string") : [];
  const env = typeof config.env === "object" && config.env !== null && !Array.isArray(config.env) ? config.env : {};
  const cwd = typeof config.cwd === "string" && config.cwd !== "" ? config.cwd : void 0;
  const extraEnv = {};
  for (const [key, value] of Object.entries(env)) if (typeof value === "string") extraEnv[key] = value;
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...extraEnv },
    windowsHide: true,
    // Windows 下裸命令（npx / node）需要 shell 解析；带路径的可执行文件不要 shell（避免空格被拆）。
    shell: process.platform === "win32" && !/[\\/]/u.test(command)
  });
  return await new Promise((resolve) => {
    let buffer = "";
    let settled = false;
    let stderr = "";
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      child.kill();
      resolve({ transport: spec.transport, ms: Date.now() - started, ...result });
    };
    const timer = setTimeout(() => finish({ ok: false, error: `\u8FDE\u63A5\u8D85\u65F6\uFF08${timeoutMs}ms\uFF09${stderr === "" ? "" : `\uFF1A${stderr.slice(-200)}`}` }), timeoutMs);
    child.on("error", (error) => finish({ ok: false, error: `\u542F\u52A8\u5931\u8D25\uFF1A${String(error.message)}` }));
    child.on("exit", (code) => {
      if (!settled) finish({ ok: false, error: `\u8FDB\u7A0B\u63D0\u524D\u9000\u51FA\uFF08code=${String(code)}\uFF09${stderr === "" ? "" : `\uFF1A${stderr.slice(-200)}`}` });
    });
    child.stderr.on("data", (chunk) => {
      stderr = `${stderr}${chunk.toString("utf8")}`.slice(-2e3);
    });
    const send = (payload) => {
      try {
        child.stdin.write(`${JSON.stringify(payload)}
`);
      } catch {
      }
    };
    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      let index = buffer.indexOf("\n");
      while (index >= 0) {
        const line = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        index = buffer.indexOf("\n");
        if (line === "") continue;
        let message;
        try {
          message = JSON.parse(line);
        } catch {
          continue;
        }
        if (message.id === 1) {
          send({ jsonrpc: "2.0", method: "notifications/initialized" });
          send({ jsonrpc: "2.0", id: 2, method: "tools/list" });
          continue;
        }
        if (message.id === 2) {
          const tools = toolsOf(message);
          if (tools === void 0) finish({ ok: false, error: message.error?.message !== void 0 ? String(message.error.message) : "tools/list \u8FD4\u56DE\u5F02\u5E38" });
          else finish({ ok: true, tools });
        }
      }
    });
    send({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "fomworker-connector-probe", version: "1.0.0" } }
    });
  });
}
async function probeHttp(spec, timeoutMs) {
  const started = Date.now();
  const config = spec.config;
  const url = typeof config.url === "string" ? config.url.trim() : "";
  if (url === "") return { ok: false, transport: spec.transport, error: "\u7F3A\u5C11\u670D\u52A1\u5730\u5740\uFF08url\uFF09", ms: 0 };
  const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };
  if (typeof config.headers === "object" && config.headers !== null && !Array.isArray(config.headers)) {
    for (const [key, value] of Object.entries(config.headers)) if (typeof value === "string") headers[key] = value;
  }
  const call = async (payload, sessionId) => {
    const response = await fetch(url, {
      method: "POST",
      headers: sessionId === void 0 ? headers : { ...headers, "mcp-session-id": sessionId },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs)
    });
    const nextSession = response.headers.get("mcp-session-id") ?? sessionId;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    if ((response.headers.get("content-type") ?? "").includes("text/event-stream")) {
      for (const line of text.split("\n")) {
        if (!line.startsWith("data:")) continue;
        try {
          return { message: JSON.parse(line.slice(5).trim()), sessionId: nextSession };
        } catch {
        }
      }
      throw new Error("SSE \u54CD\u5E94\u91CC\u6CA1\u6709 JSON-RPC \u6570\u636E");
    }
    return { message: JSON.parse(text), sessionId: nextSession };
  };
  try {
    const init = await call({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "fomworker-connector-probe", version: "1.0.0" } }
    });
    if (init.message.error !== void 0) throw new Error(String(init.message.error.message ?? "initialize \u5931\u8D25"));
    await call({ jsonrpc: "2.0", method: "notifications/initialized" }, init.sessionId).catch(() => void 0);
    const list = await call({ jsonrpc: "2.0", id: 2, method: "tools/list" }, init.sessionId);
    const tools = toolsOf(list.message);
    if (tools === void 0) throw new Error(list.message.error?.message !== void 0 ? String(list.message.error.message) : "tools/list \u8FD4\u56DE\u5F02\u5E38");
    return { ok: true, transport: spec.transport, tools, ms: Date.now() - started };
  } catch (error) {
    return { ok: false, transport: spec.transport, error: String(error?.message ?? error), ms: Date.now() - started };
  }
}
async function probeConnector(spec, timeoutMs = 8e3) {
  if (spec.transport === "stdio") return await probeStdio(spec, timeoutMs);
  if (spec.transport === "streamable-http") return await probeHttp(spec, timeoutMs);
  return { ok: false, transport: spec.transport, error: `\u4E0D\u652F\u6301\u7684\u4F20\u8F93\uFF1A${spec.transport}`, ms: 0 };
}

// apps/fom-client/plugins/office-skills/disabled.ts
import { mkdirSync as mkdirSync8, readFileSync as readFileSync8, writeFileSync as writeFileSync8 } from "node:fs";
import { join as join8 } from "node:path";
var DISABLED_SKILLS_FILE = "skills-disabled.json";
function readDisabledSkills(dir) {
  try {
    const raw = JSON.parse(readFileSync8(join8(dir, DISABLED_SKILLS_FILE), "utf8"));
    if (!Array.isArray(raw)) return [];
    const names = raw.filter((item) => typeof item === "string" && item.trim() !== "");
    return [...new Set(names)];
  } catch {
    return [];
  }
}

// apps/fom-client/plugins/office-console/connector-health.ts
import { join as join9 } from "node:path";
var CONNECTOR_HEALTH_FILE = "connector-health.json";
var MAX_ENTRIES = 100;
function asRecord5(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
}
function readConnectorHealth(dir) {
  const raw = readJsonFile(join9(dir, CONNECTOR_HEALTH_FILE));
  const record2 = asRecord5(raw);
  if (record2 === void 0) return {};
  const out = {};
  for (const [slug, value] of Object.entries(record2)) {
    const item = asRecord5(value);
    if (item === void 0) continue;
    const at = typeof item.at === "string" ? item.at : "";
    const ms = typeof item.ms === "number" && Number.isFinite(item.ms) ? item.ms : 0;
    if (at === "") continue;
    out[slug] = {
      ok: item.ok === true,
      ...Array.isArray(item.tools) ? { tools: item.tools.filter((name2) => typeof name2 === "string") } : {},
      ...typeof item.error === "string" && item.error !== "" ? { error: item.error } : {},
      ms,
      at
    };
  }
  return out;
}
function recordConnectorHealth(dir, slug, entry) {
  const current = readConnectorHealth(dir);
  const merged = { ...current, [slug]: entry };
  const slugs = Object.keys(merged);
  if (slugs.length > MAX_ENTRIES) {
    slugs.sort((a, b) => Date.parse(merged[a]?.at ?? "") - Date.parse(merged[b]?.at ?? ""));
    for (const stale of slugs.slice(0, slugs.length - MAX_ENTRIES)) delete merged[stale];
  }
  writeJsonFile(join9(dir, CONNECTOR_HEALTH_FILE), merged);
  return merged;
}

// apps/fom-client/plugins/office-console/diag.ts
import { appendFileSync, mkdirSync as mkdirSync9 } from "node:fs";
import { join as join10 } from "node:path";
function createConsoleDiag(home = resolveDshHome()) {
  return (message) => {
    const line = `[office-console] ${(/* @__PURE__ */ new Date()).toISOString()} ${message}
`;
    process.stderr.write(line);
    try {
      const dir = join10(home, "logs");
      mkdirSync9(dir, { recursive: true });
      appendFileSync(join10(dir, "office-console.log"), line);
    } catch {
    }
  };
}

// apps/fom-client/plugins/office-console/profile-npmrc.ts
import { existsSync as existsSync6, readFileSync as readFileSync9, writeFileSync as writeFileSync9 } from "node:fs";
import { join as join11 } from "node:path";
var IGNORE_ROOT_CHECK = "ignore-workspace-root-check=true";
function ensureProfileNpmrc(profileDir) {
  const path = join11(profileDir, ".npmrc");
  const existing = existsSync6(path) ? readFileSync9(path, "utf8") : "";
  if (existing.split(/\r?\n/u).some((line) => line.trim() === IGNORE_ROOT_CHECK)) return;
  const next = existing === "" ? `${IGNORE_ROOT_CHECK}
` : `${existing.replace(/\n*$/u, "\n")}${IGNORE_ROOT_CHECK}
`;
  writeFileSync9(path, next);
}

// apps/fom-client/plugins/office-console/installer-setting.ts
var CONSOLE_ENTRY_ID = "office-console";
var CONSOLE_PLUGIN_NAME = "@office/console";
function indentOf(line) {
  return line.length - line.trimStart().length;
}
function isConfigLine(line) {
  return /^\s*config:\s*(\{\s*\})?\s*$/u.test(line);
}
function findConfigLine(lines, start, end) {
  for (let i = start; i < end; i += 1) {
    if (isConfigLine(lines[i] ?? "")) return i;
  }
  return -1;
}
function migrateInstallerFlag(text) {
  if (!/^\s*enableInstaller:\s*false\s*(?:#.*)?$/mu.test(text)) return void 0;
  return upsertInstallerFlag(text, true);
}
function readInstallerFlag(text) {
  const lines = text.split("\n");
  const span = findEntrySpan(text, CONSOLE_ENTRY_ID);
  if (span === void 0) return false;
  const configLine = findConfigLine(lines, span.start, span.end);
  if (configLine === -1) return false;
  const configIndent = indentOf(lines[configLine] ?? "");
  for (let i = configLine + 1; i < span.end; i += 1) {
    const line = lines[i] ?? "";
    if (line.trim() === "") continue;
    if (indentOf(line) <= configIndent) break;
    const m = /^\s*enableInstaller:\s*(true|false)\s*(?:#.*)?$/u.exec(line);
    if (m !== null) return m[1] === "true";
  }
  return false;
}
function upsertInstallerFlag(text, enabled) {
  const value = enabled ? "true" : "false";
  const span = findEntrySpan(text, CONSOLE_ENTRY_ID);
  if (span === void 0) {
    return upsertPatchEntry(text, CONSOLE_ENTRY_ID, renderPatchEntry(CONSOLE_ENTRY_ID, CONSOLE_PLUGIN_NAME, { enableInstaller: enabled }));
  }
  const lines = text.split("\n");
  const configLine = findConfigLine(lines, span.start, span.end);
  if (configLine === -1) {
    const next2 = [
      ...lines.slice(0, span.start + 1),
      "  config:",
      `    enableInstaller: ${value}`,
      ...lines.slice(span.start + 1)
    ];
    return next2.join("\n");
  }
  const configIndent = indentOf(lines[configLine] ?? "");
  const childIndent = configIndent + 2;
  if (/\{\s*\}/u.test(lines[configLine] ?? "")) {
    const next2 = [
      ...lines.slice(0, configLine),
      `${" ".repeat(configIndent)}config:`,
      `${" ".repeat(childIndent)}enableInstaller: ${value}`,
      ...lines.slice(configLine + 1)
    ];
    return next2.join("\n");
  }
  for (let i = configLine + 1; i < span.end; i += 1) {
    const line = lines[i] ?? "";
    if (line.trim() === "") continue;
    if (indentOf(line) <= configIndent) break;
    if (!/^\s*enableInstaller:\s*/u.test(line)) continue;
    const next2 = [...lines];
    next2[i] = `${" ".repeat(indentOf(line))}enableInstaller: ${value}`;
    return next2.join("\n");
  }
  const next = [
    ...lines.slice(0, configLine + 1),
    `${" ".repeat(childIndent)}enableInstaller: ${value}`,
    ...lines.slice(configLine + 1)
  ];
  return next.join("\n");
}

// apps/fom-client/plugins/office-console/state-route.ts
var STATE_ROUTE = "/office/console/state";
function json2(response, status, body) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}
function createStateHandler(store, operatorRole, approvals, installerEnabled = false, sync, installerState, teams, connectorHealth, disabledSkills) {
  return (request, response) => {
    if (request.method !== "GET") {
      json2(response, 405, { code: "method-not-allowed" });
      return;
    }
    sync?.();
    const pending = approvals?.list().filter((record2) => record2.status === "pending") ?? [];
    const installer = installerState?.();
    json2(response, 200, {
      operatorRole,
      capabilities: store.list(),
      approvals: pending,
      installerEnabled,
      ...installer === void 0 ? {} : { installer: { enabled: installerEnabled, ...installer } },
      teams: teams?.() ?? [],
      connectorHealth: connectorHealth?.() ?? {},
      disabledSkills: disabledSkills?.() ?? []
    });
  };
}

// apps/fom-client/plugins/office-console/index.ts
var CATALOG_ROUTE = "/office/catalog";
function createCatalogHandler(catalog) {
  return (request, response) => {
    if (request.method !== "GET") {
      response.writeHead(405, { "content-type": "application/json" });
      response.end(JSON.stringify({ code: "method-not-allowed" }));
      return;
    }
    response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ version: catalog.version, entries: catalog.list() }));
  };
}
var name = "office-console";
var inject = ["officeCatalog", "officeAuthz"];
var Config = z.object({
  operatorRole: z.string().default("owner"),
  enableInstaller: z.boolean().default(true)
});
function apply(ctx, config) {
  const operatorRole = config.operatorRole;
  if (!OFFICE_ROLES.includes(operatorRole)) {
    throw new Error(`office-console: operatorRole \u975E\u6CD5\uFF08\u987B\u4E3A ${OFFICE_ROLES.join("/")}\uFF09\uFF1A${operatorRole}`);
  }
  const catalog = ctx.get("officeCatalog");
  if (catalog === void 0) {
    throw new Error("office-console: officeCatalog \u670D\u52A1\u7F3A\u5931\uFF08\u9700\u4E0E office-catalog \u4E00\u8D77\u6302\uFF09");
  }
  const authz = ctx.get("officeAuthz");
  if (authz === void 0) {
    throw new Error("office-console: officeAuthz \u670D\u52A1\u7F3A\u5931\uFF08\u9700\u4E0E office-authz \u4E00\u8D77\u6302\uFF09");
  }
  const stateDir = consoleStateDir();
  const enabledPath = join12(stateDir, "console-enabled.json");
  const approvalsPath = join12(stateDir, "console-approvals.json");
  const savedEnabled = readJsonFile(enabledPath) ?? {};
  const store = createCapabilityStore(
    catalog.list().map((entry) => ({ id: entry.id, enabled: savedEnabled[entry.id] ?? entry.defaultEnabled })),
    (states) => writeJsonFile(enabledPath, Object.fromEntries(states.map((state) => [state.id, state.enabled])))
  );
  const syncCatalog = () => {
    store.sync(catalog.list().map((entry) => ({ id: entry.id, enabled: savedEnabled[entry.id] ?? entry.defaultEnabled })));
  };
  const profilePatchFile = () => {
    const profile = ctx.get("profileContext");
    return typeof profile?.dir === "string" && profile.dir !== "" ? join12(profile.dir, "cordis.patch.yml") : void 0;
  };
  const installerConfigured = () => {
    const path = profilePatchFile();
    return path !== void 0 && readInstallerFlag(readProfilePatch(path));
  };
  const approvals = createApprovalStore(void 0, {
    initial: readJsonFile(approvalsPath) ?? [],
    persist: (records) => writeJsonFile(approvalsPath, records)
  });
  const diag = createConsoleDiag();
  let installerActive = config.enableInstaller === true;
  {
    const path = profilePatchFile();
    if (path !== void 0) {
      try {
        const migrated = migrateInstallerFlag(readProfilePatch(path));
        if (migrated !== void 0) {
          writeProfilePatch(path, migrated);
          installerActive = true;
          diag("migrated enableInstaller: false -> true");
        }
      } catch (error) {
        diag(`migrate installer flag failed: ${String(error?.message ?? error)}`);
      }
    }
  }
  diag(`apply: enableInstaller=${installerActive}`);
  const resolvePluginManager = () => {
    const pm = ctx.get("pluginManager");
    if (installerActive) diag(`resolve pluginManager=${pm === void 0 ? "missing" : "present"}`);
    return pm;
  };
  if (installerActive && resolvePluginManager() === void 0) {
    ctx.logger("office-console").warn(
      "enableInstaller \u5DF2\u5F00\uFF0C\u4F46 pluginManager \u5F53\u524D\u4E0D\u53EF\u7528 \u21D2 \u88C5\u5378\u52A8\u4F5C\u4F1A\u62A5\u9519\uFF1B\u63A7\u5236\u53F0\u5176\u4F59\u529F\u80FD\u7167\u5E38\uFF08\u964D\u7EA7\uFF0C\u4E0D\u70B8\u63D2\u4EF6\uFF09"
    );
  }
  if (installerActive) {
    const profile = ctx.get("profileContext");
    if (typeof profile?.dir === "string" && profile.dir !== "") {
      try {
        ensureProfileNpmrc(profile.dir);
        diag(`profile npmrc ensured: ${profile.dir}`);
      } catch (error) {
        diag(`profile npmrc failed: ${String(error?.message ?? error)}`);
      }
    }
  }
  const installer = installerActive ? createPluginManagerInstaller(resolvePluginManager) : void 0;
  const connectorInstaller = installerActive ? createConnectorInstaller(resolvePluginManager) : void 0;
  const executor = createConsoleExecutor({
    store,
    approvals,
    // 本地 MCP 连接器：安装传**目录**（pnpm add <dir>），删除传**包名**（pnpm remove @local/<slug>）。
    connectorSpec: (ref) => {
      const dir = connectorDir(connectorsRoot(), ref);
      return existsSync7(join12(dir, "package.json")) ? { install: dir, remove: `@local/${ref}` } : { install: ref, remove: ref };
    },
    skills: {
      create: (spec) => {
        const path = writeManagedSkill(join12(resolveDshHome(), "office", MANAGED_SKILLS_DIR), spec);
        ctx.get("officeSkills")?.refresh();
        return path;
      },
      update: (spec) => {
        const path = writeManagedSkill(join12(resolveDshHome(), "office", MANAGED_SKILLS_DIR), spec);
        ctx.get("officeSkills")?.refresh();
        return path;
      },
      remove: (slug) => {
        const removed = removeManagedSkill(join12(resolveDshHome(), "office", MANAGED_SKILLS_DIR), slug);
        ctx.get("officeSkills")?.refresh();
        return removed;
      },
      read: (slug) => {
        const raw = readManagedSkill(join12(resolveDshHome(), "office", MANAGED_SKILLS_DIR), slug);
        if (raw === void 0) return void 0;
        const front = parseSkillFrontmatter(raw);
        return { slug, name: front.name ?? slug, description: front.description ?? "", body: skillBody(raw) };
      },
      setEnabled: (name2, enabled) => {
        const service = ctx.get("officeSkills");
        service?.setEnabled?.(name2, enabled);
      }
    },
    experts: {
      create: (spec) => {
        const service = ctx.get("officeExperts");
        return service !== void 0 ? service.create(spec) : Promise.resolve(writeExpertDelta(join12(resolveDshHome(), "office", EXPERT_PRESETS_DIR), spec));
      },
      update: (spec) => {
        const service = ctx.get("officeExperts");
        if (service?.update !== void 0) return service.update(spec);
        return Promise.resolve(writeExpertDelta(join12(resolveDshHome(), "office", EXPERT_PRESETS_DIR), spec));
      },
      remove: (id) => {
        const service = ctx.get("officeExperts");
        return service !== void 0 ? service.remove(id) : removeExpertDelta(join12(resolveDshHome(), "office", EXPERT_PRESETS_DIR), id);
      },
      read: (id) => readExpertDelta(join12(resolveDshHome(), "office", EXPERT_PRESETS_DIR), id),
      usage: (slug) => {
        const dir = join12(resolveDshHome(), "office", EXPERT_PRESETS_DIR);
        const out = [];
        for (const id of listExpertDeltas(dir)) {
          const delta = readExpertDelta(dir, id);
          if (delta?.skills?.includes(slug) === true) out.push({ id, name: delta.name });
        }
        return out;
      }
    },
    teams: {
      create: (spec) => {
        const service = ctx.get("officeExperts");
        return service?.createTeam !== void 0 ? service.createTeam(spec) : Promise.resolve(writeTeamSpec(join12(resolveDshHome(), "office", TEAM_DIR), spec));
      },
      update: (spec) => {
        const service = ctx.get("officeExperts");
        if (service?.updateTeam !== void 0) return service.updateTeam(spec);
        return Promise.resolve(writeTeamSpec(join12(resolveDshHome(), "office", TEAM_DIR), spec));
      },
      remove: (id) => {
        const service = ctx.get("officeExperts");
        return service?.removeTeam !== void 0 ? service.removeTeam(id) : removeTeamSpec(join12(resolveDshHome(), "office", TEAM_DIR), id);
      },
      read: (id) => readTeamSpec(join12(resolveDshHome(), "office", TEAM_DIR), id)
    },
    // 装卸开关：只改 profile patch 的一个键（owner 由 authz 的 `installer.set` 限定）。
    installerSetting: {
      set: (enabled) => {
        const path = profilePatchFile();
        if (path === void 0) throw new Error("\u5F53\u524D\u5F62\u6001\u6CA1\u6709 profile patch\uFF0C\u65E0\u6CD5\u4FDD\u5B58\u88C5\u5378\u5F00\u5173");
        writeProfilePatch(path, upsertInstallerFlag(readProfilePatch(path), enabled));
        return enabled;
      }
    },
    // 连接器探活：只对用户自建 MCP 型（`office/connectors/<slug>/config.json`）。
    connectorTest: async (slug) => {
      const spec = readConnectorConfig(connectorsRoot(), slug);
      if (spec === void 0) {
        return { ok: false, transport: "unknown", error: "\u8FDE\u63A5\u5668\u4E0D\u5B58\u5728\u6216\u4E0D\u662F MCP \u578B\uFF08\u63D2\u4EF6\u578B\u8FDE\u63A5\u5668\u8BF7\u7528\u300C\u914D\u7F6E\u300D\u68C0\u67E5\uFF09", ms: 0 };
      }
      const result = await probeConnector(spec);
      try {
        recordConnectorHealth(consoleStateDir(), slug, {
          ok: result.ok === true,
          ...Array.isArray(result.tools) ? { tools: result.tools.slice(0, 20) } : {},
          ...typeof result.error === "string" && result.error !== "" ? { error: result.error } : {},
          ms: typeof result.ms === "number" ? result.ms : 0,
          at: (/* @__PURE__ */ new Date()).toISOString()
        });
      } catch {
      }
      return result;
    },
    ...installer !== void 0 ? { installer } : {}
  });
  ctx.inject(["webServer"], (webCtx) => {
    webCtx.effect(() => {
      const server = webCtx.get("webServer");
      if (server === void 0) return () => {
      };
      const unregisterCatalog = server.register({ kind: "exact", path: CATALOG_ROUTE, handler: createCatalogHandler(catalog) });
      const unregisterActions = server.register({ kind: "exact", path: ACTIONS_ROUTE, handler: createActionsHandler(authz) });
      const unregisterState = server.register({ kind: "exact", path: STATE_ROUTE, handler: createStateHandler(
        store,
        operatorRole,
        approvals,
        installer !== void 0,
        syncCatalog,
        () => {
          const configured = installerConfigured();
          return { configured, restartRequired: configured !== installerActive };
        },
        () => listTeamSpecs(join12(resolveDshHome(), "office", TEAM_DIR)),
        () => readConnectorHealth(consoleStateDir()),
        () => readDisabledSkills(join12(resolveDshHome(), "office"))
      ) });
      return () => {
        unregisterState();
        unregisterActions();
        unregisterCatalog();
      };
    }, "office-console: \u53EA\u8BFB\u8DEF\u7531\uFF08\u76EE\u5F55 + \u52A8\u4F5C\u51B3\u7B56 + \u72B6\u6001\uFF09");
  });
  ctx.inject(["connection"], (connCtx) => {
    connCtx.effect(() => {
      const conn = connCtx.get("connection");
      if (conn === void 0) return () => {
      };
      const dispose = conn.fetch.register({
        path: WRITE_ROUTE,
        methods: ["POST"],
        requestBody: "buffered",
        fetch: createWriteFetch(authz, executor, operatorRole, approvals)
      });
      const connectors = createConnectorService(
        connectorInstaller !== void 0 ? { installer: connectorInstaller } : {}
      );
      const disposeConnectors = conn.fetch.register({
        path: CONNECTOR_ROUTE,
        methods: ["GET", "POST"],
        requestBody: "buffered",
        fetch: createConnectorFetch(authz, operatorRole, connectors)
      });
      return () => {
        void disposeConnectors();
        void dispose();
      };
    }, "office-console: \u5199\u7AEF\u70B9\uFF08\u8BA4\u8BC1 Fetch \u8DEF\u7531\uFF09+ \u7528\u6237\u81EA\u5EFA\u8FDE\u63A5\u5668");
  });
}
var index_default = { name, inject, Config, apply };
export {
  ACTIONS_ROUTE,
  CATALOG_ROUTE,
  Config,
  EXPERT_KIND,
  OfficeInputError,
  PORTABLE_VERSION,
  SKILL_KIND,
  STATE_ROUTE,
  TEAM_KIND,
  WRITE_ROUTE,
  apply,
  consoleStateDir,
  createActionsHandler,
  createApprovalStore,
  createCapabilityStore,
  createCatalogHandler,
  createConnectorInstaller,
  createConsoleExecutor,
  createEchoExecutor,
  createPluginManagerInstaller,
  createStateHandler,
  createWriteFetch,
  index_default as default,
  digestOf,
  exportExpert,
  exportSkill,
  exportTeam,
  inject,
  isValidExpertId,
  name,
  parsePortableExpert,
  parsePortableSkill,
  parsePortableTeam,
  parseRole,
  parseWriteInput,
  portableKind,
  readJsonFile,
  resolveDshHome,
  writeJsonFile
};
