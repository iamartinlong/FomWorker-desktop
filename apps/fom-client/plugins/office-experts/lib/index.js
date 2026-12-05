// apps/fom-client/plugins/office-experts/index.ts
import { homedir } from "node:os";
import { join as join3 } from "node:path";
import { existsSync as existsSync3 } from "node:fs";

// apps/fom-client/plugins/office-experts/base.ts
var OFFICE_PERSONA_PREFIX = "\u4F60\u662F FomWorker \u529E\u516C\u52A9\u7406\uFF0C\u5E2E\u52A9\u5458\u5DE5\u5B8C\u6210\u65E5\u5E38\u529E\u516C\u4EFB\u52A1\uFF1A\u6587\u6863\u4E0E\u8868\u683C\u3001\u4F1A\u8BAE\u7EAA\u8981\u3001\u4FE1\u606F\u68C0\u7D22\u3001\u65E5\u7A0B\u4E0E\u5F85\u529E\u3001\u4EA4\u4ED8\u7269\u751F\u6210\u7B49\u3002";
var OFFICE_PERSONA_SUFFIX = "\u56DE\u7B54\u4FDD\u6301\u7B80\u6D01\u3001\u53EF\u6267\u884C\uFF1B\u6D89\u53CA\u6587\u4EF6\u64CD\u4F5C\u65F6\u5148\u786E\u8BA4\u8DEF\u5F84\u4E0E\u8303\u56F4\u3002";
var OFFICE_BASE = Object.freeze([
  { id: "persona", name: "@deepseek-ai/dsh-persona", config: { prefix: OFFICE_PERSONA_PREFIX, suffix: OFFICE_PERSONA_SUFFIX } },
  { id: "agent-instructions", name: "@deepseek-ai/dsh-agent-instructions", config: { maxBytes: 65536 } },
  { id: "time-context", name: "@deepseek-ai/dsh-time-context" },
  { id: "tool-fs", name: "@deepseek-ai/dsh-tool-fs" },
  { id: "tool-fs-search", name: "@deepseek-ai/dsh-tool-fs-search", config: { sampleOverCapGlobResults: false } },
  { id: "tool-todo", name: "@deepseek-ai/dsh-tool-todo", config: { allowParallelInProgress: true } },
  { id: "tool-web", name: "@deepseek-ai/dsh-tool-web", config: { fetch: true, searchTimeoutMs: 6e4 } },
  { id: "tool-ask-user", name: "@deepseek-ai/dsh-tool-ask-user" },
  { id: "tool-skill", name: "@deepseek-ai/dsh-tool-skill" },
  { id: "skill-filesystem", name: "@deepseek-ai/dsh-skill-filesystem" },
  // 办公技能 provider（C4b）：专家组合挂它 ⇒ 覆盖全局同名 provider、**只带选中技能**（delta.skills）。
  { id: "office-skills", name: "@office/skills", config: {} },
  { id: "tool-schedule", name: "@deepseek-ai/dsh-tool-schedule" },
  { id: "present", name: "@deepseek-ai/dsh-tool-present" },
  {
    id: "compaction",
    name: "cordis:group",
    group: true,
    isolate: { compaction: true, toolResultPruner: true },
    config: [
      { id: "compaction-basic", name: "@deepseek-ai/dsh-compaction-basic" },
      { id: "command-compact", name: "@deepseek-ai/dsh-command-compact" },
      { id: "tool-result-pruner", name: "@deepseek-ai/dsh-compaction-tool-result-pruner", config: { thresholdChars: 8192, headChars: 4096, tailChars: 1024 } }
    ]
  },
  // —— 高级能力（默认关；专家可勾选开启）——
  // ⚠️ 内核要求 `plan-mode` / `tool-subagent` 落在**带 isolate 的组**里（真进程实测：平铺会
  // `Preset services require isolate realms: planMode`）⇒ 照内核 `standard` 用 `cordis:group` + `isolate` 包一层。
  {
    id: "plan-mode",
    name: "cordis:group",
    group: true,
    isolate: { planMode: true },
    disabled: true,
    config: [
      {
        id: "plan-mode-plugin",
        name: "@deepseek-ai/dsh-plan-mode",
        config: {
          section: "You are in plan mode. Explore first with non-mutating reads, then submit a decision-complete plan through exit_plan_mode. Do not edit or write files until the plan is approved."
        }
      }
    ]
  },
  {
    id: "tool-subagent",
    name: "cordis:group",
    group: true,
    isolate: { workflowEngine: true },
    disabled: true,
    config: [
      {
        id: "tool-subagent-plugin",
        name: "@deepseek-ai/dsh-tool-subagent",
        config: { provider: "spawn", toolName: "subagent", modelSelectionSettings: true, backgroundMode: "continuable" }
      }
    ]
  }
]);
var ADVANCED_ROW_IDS = Object.freeze(["tool-subagent", "plan-mode"]);

// apps/fom-client/plugins/office-experts/compose.ts
function cloneRow(row) {
  return {
    ...row.id === void 0 ? {} : { id: row.id },
    name: row.name,
    ...row.config === void 0 ? {} : { config: structuredClone(row.config) },
    ...row.disabled === void 0 ? {} : { disabled: row.disabled },
    ...row.group === void 0 ? {} : { group: row.group },
    ...row.isolate === void 0 ? {} : { isolate: { ...row.isolate } }
  };
}
function composeExpertRows(delta) {
  const rows = OFFICE_BASE.map(cloneRow);
  const byId = /* @__PURE__ */ new Map();
  for (const row of rows) if (row.id !== void 0) byId.set(row.id, row);
  if (delta.persona.prefix !== void 0 || delta.persona.suffix !== void 0) {
    const persona = byId.get("persona");
    if (persona !== void 0) {
      const config = persona.config ?? {};
      persona.config = { ...config, ...delta.persona };
    }
  }
  for (const id of delta.tools.enable ?? []) {
    const row = byId.get(id);
    if (row !== void 0) row.disabled = false;
  }
  for (const id of delta.tools.disable ?? []) {
    const row = byId.get(id);
    if (row !== void 0) row.disabled = true;
  }
  const skillsRow = byId.get("office-skills");
  if (skillsRow !== void 0 && delta.skills !== void 0) {
    skillsRow.config = { ...skillsRow.config ?? {}, skills: delta.skills };
  }
  return rows;
}
function composeExpert(delta) {
  return {
    id: delta.id,
    name: delta.name,
    description: delta.description,
    ...delta.order === void 0 ? {} : { order: delta.order },
    plugins: composeExpertRows(delta)
  };
}

// apps/fom-client/plugins/office-experts/bundled.ts
var GENERAL_OFFICE_ID = "general-office";
var BUNDLED_EXPERTS = Object.freeze([
  {
    id: GENERAL_OFFICE_ID,
    name: "\u901A\u7528\u529E\u516C\u52A9\u624B",
    description: "\u9ED8\u8BA4\u4E13\u5BB6\uFF1A\u9762\u5411\u65E5\u5E38\u529E\u516C\u573A\u666F\u7684\u901A\u7528 agent \u7EC4\u5408\uFF08\u6587\u6863\u4E0E\u8868\u683C\u3001\u4F1A\u8BAE\u7EAA\u8981\u3001\u4FE1\u606F\u68C0\u7D22\u3001\u65E5\u7A0B\u4E0E\u5F85\u529E\u3001\u4EA4\u4ED8\u7269\u751F\u6210\uFF09\u3002",
    persona: {},
    tools: {}
  }
]);
function bundledExpertName(id) {
  return BUNDLED_EXPERTS.find((expert) => expert.id === id)?.name;
}

// apps/fom-client/plugins/office-experts/delta.ts
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
var EXPERT_PRESETS_DIR = "presets";
function isValidExpertId(id) {
  return /^[a-z0-9][a-z0-9._-]*$/u.test(id);
}
var PresetInputError = class extends Error {
  code = "invalid-input";
  constructor(message) {
    super(message);
    this.name = "PresetInputError";
  }
};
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
    return readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map((entry) => entry.name.slice(0, -".json".length)).filter(isValidExpertId).sort();
  } catch {
    return [];
  }
}
function readExpertDelta(dir, id) {
  try {
    return parseExpertDelta(JSON.parse(readFileSync(join(dir, `${id}.json`), "utf8"))).delta;
  } catch {
    return void 0;
  }
}
function writeExpertDelta(dir, delta) {
  if (!isValidExpertId(delta.id)) throw new Error(`\u975E\u6CD5\u4E13\u5BB6 id\uFF1A${delta.id}`);
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${delta.id}.json`);
  writeFileSync(path, `${JSON.stringify(delta, void 0, 2)}
`);
  return path;
}
function removeExpertDelta(dir, id) {
  if (!isValidExpertId(id)) return false;
  const path = join(dir, `${id}.json`);
  if (!existsSync(path)) return false;
  rmSync(path, { force: true });
  return true;
}

// apps/fom-client/plugins/office-experts/team.ts
import { existsSync as existsSync2, mkdirSync as mkdirSync2, readFileSync as readFileSync2, readdirSync as readdirSync2, rmSync as rmSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { join as join2 } from "node:path";
var TEAM_DIR = "teams";
var TeamInputError = class extends PresetInputError {
  constructor(message) {
    super(message);
    this.name = "TeamInputError";
  }
};
function teamIdProblem(id, state) {
  if (state.expertExists) return `\u300C${id}\u300D\u5DF2\u88AB\u4E13\u5BB6\u4F7F\u7528\uFF1A\u4E13\u5BB6\u4E0E\u56E2\u961F\u5171\u7528 preset \u547D\u540D\u7A7A\u95F4\uFF0C\u8BF7\u6362\u4E00\u4E2A\u6807\u8BC6`;
  if (state.teamExists) return `\u4E13\u5BB6\u56E2\u300C${id}\u300D\u5DF2\u5B58\u5728\uFF1A\u8981\u6539\u8BF7\u7528\u7F16\u8F91\uFF08\u5BFC\u5165\u4F1A\u8986\u76D6\uFF09`;
  return void 0;
}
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
    return readdirSync2(dir, { withFileTypes: true }).filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map((entry) => entry.name.slice(0, -".json".length)).filter(isValidExpertId).sort();
  } catch {
    return [];
  }
}
function readTeamSpec(dir, id) {
  try {
    return parseTeamSpec(JSON.parse(readFileSync2(join2(dir, `${id}.json`), "utf8"))).team;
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
  mkdirSync2(dir, { recursive: true });
  const path = join2(dir, `${team.id}.json`);
  writeFileSync2(path, `${JSON.stringify(team, void 0, 2)}
`);
  return path;
}
function removeTeamSpec(dir, id) {
  if (!isValidExpertId(id)) return false;
  const path = join2(dir, `${id}.json`);
  if (!existsSync2(path)) return false;
  rmSync2(path, { force: true });
  return true;
}
function teamBrief(team) {
  const roles = team.roles.map((role) => `- ${role.name}\uFF1A${role.persona ?? "\uFF08\u6309\u56E2\u961F\u76EE\u6807\u81EA\u884C\u53D1\u6325\uFF09"}`).join("\n");
  const how = team.strategy === "sequential" ? "\u6309\u987A\u5E8F\u6D3E\u53D1\uFF1A\u628A\u524D\u4E00\u4E2A\u89D2\u8272\u7684\u7ED3\u8BBA\u5199\u8FDB\u4E0B\u4E00\u4E2A\u89D2\u8272\u7684\u3010\u4E0A\u4E0B\u6587\u3011\uFF0C\u6700\u540E\u6C47\u603B\u3002" : "\u4E00\u6B21\u5E76\u884C\u6D3E\u53D1\u591A\u4E2A\u89D2\u8272\uFF08\u53EF\u4EE5\u591A\u6B21\u8C03\u7528 subagent\uFF09\uFF0C\u7B49\u5168\u90E8\u8FD4\u56DE\u540E\u6C47\u603B\u3002";
  return [
    `\u3010\u4E13\u5BB6\u56E2\u300C${team.name}\u300D\u3011\u4F60\u662F\u56E2\u957F\uFF0C\u8D1F\u8D23\u628A\u4EFB\u52A1\u62C6\u7ED9\u4E0B\u5217\u89D2\u8272\uFF0C\u5E76\u6C47\u603B\u4ED6\u4EEC\u7684\u7ED3\u679C\u3002`,
    roles,
    `\u6D3E\u53D1\u65B9\u5F0F\uFF1A${how}`,
    "\u5FC5\u987B\u7528 subagent \u5DE5\u5177\u771F\u5B9E\u6D3E\u53D1\u6BCF\u4E2A\u89D2\u8272\uFF1B\u4E0D\u8981\u81EA\u5DF1\u5728\u56DE\u590D\u91CC\u626E\u6F14\u89D2\u8272\u3001\u6A21\u62DF\u6216\u5047\u88C5\u5DF2\u7ECF\u6D3E\u53D1\u3002",
    "\u6BCF\u6B21\u6D3E\u53D1\u90FD\u8981\u5199\u6E05\u3010\u4EFB\u52A1\u3011\u3010\u4E0A\u4E0B\u6587\u3011\u3010\u8F93\u51FA\u8981\u6C42\u3011\uFF1B\u5B50\u4EE3\u7406\u770B\u4E0D\u5230\u672C\u4F1A\u8BDD\u5386\u53F2\uFF0C\u4E0A\u4E0B\u6587\u5FC5\u987B\u81EA\u5DF1\u5E26\u4E0A\u3002",
    "\u6700\u540E\u6574\u5408\u6210\u4E00\u4EFD\u7B54\u590D\uFF0C\u6CE8\u660E\u6BCF\u6761\u7ED3\u8BBA\u6765\u81EA\u54EA\u4E2A\u89D2\u8272\uFF1B\u67D0\u4E2A\u89D2\u8272\u5931\u8D25\u8981\u5982\u5B9E\u8BF4\u660E\uFF0C\u4E0D\u8981\u7F16\u9020\u3002"
  ].join("\n");
}
function composeTeamDelta(team, lead) {
  const suffix = [lead?.persona.suffix, teamBrief(team)].filter((part) => part !== void 0 && part !== "").join("\n\n");
  const enable = [.../* @__PURE__ */ new Set([...lead?.tools.enable ?? [], "tool-subagent"])];
  const disable = (lead?.tools.disable ?? []).filter((id) => id !== "tool-subagent");
  return {
    id: team.id,
    name: team.name,
    description: team.description,
    persona: {
      ...lead?.persona.prefix === void 0 ? {} : { prefix: lead.persona.prefix },
      suffix
    },
    tools: {
      enable,
      ...disable.length === 0 ? {} : { disable }
    },
    ...lead?.skills === void 0 ? {} : { skills: lead.skills },
    ...lead?.examples === void 0 ? {} : { examples: lead.examples }
  };
}

// apps/fom-client/plugins/office-experts/tool.ts
import { defineTool } from "@deepseek-ai/dsh-tools";
function csv(value) {
  if (value === void 0) return void 0;
  const items = value.split(",").map((item) => item.trim()).filter((item) => item !== "");
  return items.length === 0 ? void 0 : items;
}
function createExpertTools(port) {
  const create = defineTool({
    name: "expert_create",
    description: "\u521B\u5EFA\u4E00\u4E2A\u300C\u4E13\u5BB6\u300D\uFF08\u53EF\u53EC\u5524\u7684 agent preset\uFF09\uFF1A\u4EBA\u8BBE + \u80FD\u529B\u52FE\u9009\u3002\u7528\u5B83\u628A\u7528\u6237\u63CF\u8FF0\u7684\u5C97\u4F4D/\u89D2\u8272/\u5DE5\u4F5C\u65B9\u6CD5\u6C89\u6DC0\u6210\u4E00\u4E2A\u4E13\u5BB6\u3002\u521B\u5EFA\u524D\u5148\u95EE\u6E05\uFF1A\u540D\u79F0\u3001\u4EBA\u8BBE\uFF08\u662F\u8C01 + \u4EC0\u4E48\u80CC\u666F + \u64C5\u957F\u4EC0\u4E48\uFF09\u3001\u8981\u4E0D\u8981\u5F00\u9AD8\u7EA7\u80FD\u529B\uFF08plan-mode / tool-subagent\uFF09\u3002\u4E13\u5BB6\u4E0D\u7ED1\u6A21\u578B\uFF08\u6A21\u578B\u5728\u5BF9\u8BDD\u6846\u91CC\u9009\uFF09\u3002",
    parameters: {
      id: { type: "string", required: true, description: "\u4E13\u5BB6\u6807\u8BC6\uFF1A\u5C0F\u5199\u5B57\u6BCD\u6570\u5B57\u4E0E `.` `_` `-`\uFF0C\u4F5C\u6587\u4EF6\u540D\uFF0C\u5982 `contract-review`\u3002" },
      name: { type: "string", required: true, description: "\u5C55\u793A\u540D\uFF0C\u5982\u300C\u5408\u540C\u5BA1\u9605\u5B98\u300D\u3002" },
      description: { type: "string", description: "\u4E00\u53E5\u8BDD\u8BF4\u660E\u3002" },
      personaPrefix: { type: "string", description: "\u4EBA\u8BBE\u524D\u7F00\uFF1A\u662F\u8C01 + \u6709\u4EC0\u4E48\u80CC\u666F\uFF08\u4E0D\u8981\u5199\u6210\u4EFB\u52A1\u672C\u8EAB\uFF09\u3002" },
      personaSuffix: { type: "string", description: "\u4EBA\u8BBE\u540E\u7F00\uFF1A\u8865\u5145\u7EA6\u675F\uFF08\u5982\u300C\u4E0D\u786E\u5B9A\u65F6\u5148\u95EE\uFF0C\u4E0D\u8981\u81C6\u6D4B\u300D\uFF09\u3002" },
      tools: { type: "string", description: "\u8981\u5F00\u542F\u7684**\u9AD8\u7EA7\u80FD\u529B**\uFF0C\u9017\u53F7\u5206\u9694\uFF08\u53EF\u9009 `plan-mode`\u3001`tool-subagent`\uFF09\u3002" },
      skills: { type: "string", description: "\u8981\u5E26\u7684\u6280\u80FD\u540D\uFF0C\u9017\u53F7\u5206\u9694\uFF08\u53EF\u9009\uFF09\u3002" }
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: { type: "string", required: true },
          path: { type: "string", required: true }
        }
      },
      render: (_args, value) => [{ type: "text", text: `\u5DF2\u521B\u5EFA\u4E13\u5BB6 ${value.id}\uFF08${value.path}\uFF09` }]
    },
    async execute(args) {
      const enabledTools = csv(args.tools);
      const skills = csv(args.skills);
      const delta = {
        id: args.id,
        name: args.name,
        description: args.description ?? "",
        persona: {
          ...args.personaPrefix === void 0 || args.personaPrefix === "" ? {} : { prefix: args.personaPrefix },
          ...args.personaSuffix === void 0 || args.personaSuffix === "" ? {} : { suffix: args.personaSuffix }
        },
        tools: { ...enabledTools === void 0 ? {} : { enable: enabledTools } },
        ...skills === void 0 ? {} : { skills }
      };
      const result = await port.create(delta);
      return { id: result.id, path: result.path };
    }
  });
  return { create };
}

// apps/fom-client/plugins/office-experts/index.ts
var name = "office-experts";
var inject = ["agentPresets", "tools"];
function resolveDshHome() {
  const home = process.env.DSH_HOME;
  return home !== void 0 && home !== "" ? home : join3(homedir(), ".dsh");
}
function expertPresetsDir(home = resolveDshHome()) {
  return join3(home, "office", EXPERT_PRESETS_DIR);
}
function teamDir(home = resolveDshHome()) {
  return join3(home, "office", TEAM_DIR);
}
function loadExpertDefinitions(dir) {
  const definitions = [];
  for (const id of listExpertDeltas(dir)) {
    const delta = readExpertDelta(dir, id);
    if (delta !== void 0) definitions.push(composeExpert(delta));
  }
  return definitions;
}
function apply(ctx) {
  const presets = ctx.get("agentPresets");
  if (presets === void 0) throw new Error("office-experts: agentPresets \u670D\u52A1\u7F3A\u5931");
  const tools = ctx.get("tools");
  if (tools === void 0) throw new Error("office-experts: tools \u670D\u52A1\u7F3A\u5931");
  const dir = expertPresetsDir();
  const teamsDir = teamDir();
  const disposers = /* @__PURE__ */ new Map();
  const disposePreset = async (id) => {
    const dispose = disposers.get(id);
    if (dispose === void 0) return;
    disposers.delete(id);
    await dispose();
  };
  const create = async (delta) => {
    const bundled = bundledExpertName(delta.id);
    if (bundled !== void 0) throw new PresetInputError(`\u300C${delta.id}\u300D\u662F\u968F\u5305\u4E13\u5BB6\uFF08${bundled}\uFF09\uFF0C\u8BF7\u6362\u4E00\u4E2A\u6807\u8BC6`);
    if (existsSync3(join3(teamsDir, `${delta.id}.json`))) {
      throw new PresetInputError(`\u300C${delta.id}\u300D\u5DF2\u662F\u4E13\u5BB6\u56E2\uFF1A\u4E13\u5BB6\u4E0E\u56E2\u961F\u5171\u7528 preset \u547D\u540D\u7A7A\u95F4\uFF0C\u8BF7\u6362\u4E00\u4E2A\u6807\u8BC6`);
    }
    await disposePreset(delta.id);
    const path = writeExpertDelta(dir, delta);
    const dispose = await presets.register(composeExpert(delta));
    disposers.set(delta.id, dispose);
    return path;
  };
  const update = async (delta) => {
    if (!existsSync3(join3(dir, `${delta.id}.json`))) throw new Error(`\u4E13\u5BB6\u4E0D\u5B58\u5728\uFF1A${delta.id}`);
    await disposePreset(delta.id);
    const path = writeExpertDelta(dir, delta);
    const dispose = await presets.register(composeExpert(delta));
    disposers.set(delta.id, dispose);
    return path;
  };
  const remove = (id) => {
    const removed = removeExpertDelta(dir, id);
    const dispose = disposers.get(id);
    if (dispose !== void 0) {
      disposers.delete(id);
      void dispose();
    }
    return removed;
  };
  const leadDeltaOf = (team) => team.lead === void 0 ? void 0 : readExpertDelta(dir, team.lead);
  const registerTeam = async (team) => {
    await disposePreset(team.id);
    const dispose = await presets.register(composeExpert(composeTeamDelta(team, leadDeltaOf(team))));
    disposers.set(team.id, dispose);
  };
  const createTeam = async (team) => {
    const bundled = bundledExpertName(team.id);
    const problem = bundled === void 0 ? teamIdProblem(team.id, {
      teamExists: existsSync3(join3(teamsDir, `${team.id}.json`)),
      expertExists: existsSync3(join3(dir, `${team.id}.json`))
    }) : `\u300C${team.id}\u300D\u662F\u968F\u5305\u4E13\u5BB6\uFF08${bundled}\uFF09\uFF0C\u8BF7\u6362\u4E00\u4E2A\u6807\u8BC6`;
    if (problem !== void 0) throw new TeamInputError(problem);
    const path = writeTeamSpec(teamsDir, team);
    await registerTeam(team);
    return path;
  };
  const updateTeam = async (team) => {
    if (!existsSync3(join3(teamsDir, `${team.id}.json`))) throw new TeamInputError(`\u4E13\u5BB6\u56E2\u4E0D\u5B58\u5728\uFF1A${team.id}`);
    const path = writeTeamSpec(teamsDir, team);
    await registerTeam(team);
    return path;
  };
  const removeTeam = (id) => {
    const removed = removeTeamSpec(teamsDir, id);
    const dispose = disposers.get(id);
    if (dispose !== void 0) {
      disposers.delete(id);
      void dispose();
    }
    return removed;
  };
  ctx.effect(() => {
    const bundledDefinitions = BUNDLED_EXPERTS.filter((delta) => !existsSync3(join3(dir, `${delta.id}.json`))).map((delta) => composeExpert(delta));
    const definitions = loadExpertDefinitions(dir);
    const teamDefinitions = [];
    for (const id of listTeamIds(teamsDir)) {
      const team = readTeamSpec(teamsDir, id);
      if (team === void 0) continue;
      if (existsSync3(join3(dir, `${id}.json`))) continue;
      teamDefinitions.push(composeExpert(composeTeamDelta(team, leadDeltaOf(team))));
    }
    const logger = ctx.logger("office-experts");
    let disposed = false;
    void (async () => {
      for (const definition of [...bundledDefinitions, ...definitions, ...teamDefinitions]) {
        if (disposed) return;
        try {
          const dispose = await presets.register(definition);
          if (disposed) {
            await dispose();
            return;
          }
          disposers.set(definition.id, dispose);
        } catch (error) {
          logger.warn(`preset ${definition.id} \u6CE8\u518C\u5931\u8D25\uFF1A${String(error)}`);
        }
      }
    })();
    return async () => {
      disposed = true;
      const all = [...disposers.values()];
      disposers.clear();
      await Promise.allSettled(all.map((dispose) => dispose()));
    };
  });
  ctx.effect(() => {
    const expertTools = createExpertTools({ create: async (delta) => ({ id: delta.id, path: await create(delta) }) });
    return tools.register(expertTools.create);
  });
  ctx.effect(() => ctx.reflect.provide("officeExperts", { create, update, remove, createTeam, updateTeam, removeTeam }));
}
var index_default = { name, inject, apply };
export {
  ADVANCED_ROW_IDS,
  BUNDLED_EXPERTS,
  EXPERT_PRESETS_DIR,
  GENERAL_OFFICE_ID,
  OFFICE_BASE,
  OFFICE_PERSONA_PREFIX,
  OFFICE_PERSONA_SUFFIX,
  PresetInputError,
  TEAM_DIR,
  TeamInputError,
  apply,
  bundledExpertName,
  composeExpert,
  composeExpertRows,
  composeTeamDelta,
  createExpertTools,
  index_default as default,
  expertPresetsDir,
  inject,
  isValidExpertId,
  listExpertDeltas,
  listTeamIds,
  listTeamSpecs,
  loadExpertDefinitions,
  name,
  parseExpertDelta,
  parseTeamSpec,
  readExpertDelta,
  readTeamSpec,
  removeExpertDelta,
  removeTeamSpec,
  resolveDshHome,
  teamBrief,
  teamDir,
  teamIdProblem,
  writeExpertDelta,
  writeTeamSpec
};
