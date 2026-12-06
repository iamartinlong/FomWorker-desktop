window.__ModuleLoader__.load({
	id: "@office/console",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		// \0fom-css:F:\deepseek\deepseek harness\apps\fom-client\ui\src\Textarea.module.css.mjs
		const css$3 = ".OUMTKq_textarea{box-sizing:border-box;resize:vertical;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);width:100%;min-height:96px;color:var(--dsw-alias-label-primary);padding:8px 10px;font-family:inherit;font-size:13px;line-height:20px}.OUMTKq_textarea:focus{border-color:var(--dsw-alias-state-business-primary);outline:none}.OUMTKq_textarea::placeholder{color:var(--dsw-alias-label-tertiary)}";
		const tagId$3 = "@office/console/F:\\deepseek\\deepseek harness\\apps\\fom-client\\ui\\src\\Textarea.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-fom-css=" + JSON.stringify(tagId$3) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.fomPlugin = "@office/console";
			tag.dataset.fomCss = tagId$3;
			tag.textContent = css$3;
			document.head.appendChild(tag);
		}
		var Textarea_module_css_default = { "textarea": "OUMTKq_textarea" };
		// ../../ui/src/Textarea.tsx
		/**
		* 多行文本输入。内核 `ui-primitives` 无此原子（`Input` 是单行、`InlineEditor` 是行内短草稿），
		* 故在组合层补齐；样式走 `Textarea.module.css`，与 `Input` 对齐。
		* @param ref - 原生 textarea，供焦点控制。
		* @returns textarea 元素；原生属性透传。
		*/
		const Textarea = (0, react.forwardRef)(function Textarea({ className, ...rest }, ref) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
				ref,
				className: className === void 0 ? Textarea_module_css_default.textarea : `${Textarea_module_css_default.textarea} ${className}`,
				...rest
			});
		});
		// \0fom-css:F:\deepseek\deepseek harness\apps\fom-client\ui\src\Card.module.css.mjs
		const css$2 = ".pdpsDG_card{border:.5px solid var(--dsw-alias-settings-card-stroke);background:var(--dsw-alias-settings-card-fill);border-radius:12px;flex-direction:column;gap:8px;padding:14px;display:flex}.pdpsDG_form{border-color:var(--dsw-alias-border-l);background:var(--dsw-alias-bg-overlay)}";
		const tagId$2 = "@office/console/F:\\deepseek\\deepseek harness\\apps\\fom-client\\ui\\src\\Card.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-fom-css=" + JSON.stringify(tagId$2) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.fomPlugin = "@office/console";
			tag.dataset.fomCss = tagId$2;
			tag.textContent = css$2;
			document.head.appendChild(tag);
		}
		var Card_module_css_default = {
			"card": "pdpsDG_card",
			"form": "pdpsDG_form"
		};
		// ../../ui/src/Card.tsx
		/**
		* 卡片容器。内核 `ui-primitives` 无通用卡片原子，故在组合层补齐：
		* 只提供表面与内部纵向布局，内容与交互由调用方决定。
		* 样式走 `Card.module.css`（构建期编译成幂等 style 注入）。
		* @param props.variant - 表面（默认 `card`）。
		* @param props.className - 布局放置。
		* @returns 卡片元素。
		*/
		function Card({ variant = "card", className, children }) {
			const cls = variant === "form" ? `${Card_module_css_default.card} ${Card_module_css_default.form}` : Card_module_css_default.card;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: className === void 0 ? cls : `${cls} ${className}`,
				children
			});
		}
		// \0fom-css:F:\deepseek\deepseek harness\apps\fom-client\ui\src\LineTabs.module.css.mjs
		const css$1 = ".HwPzea_tabs{border-bottom:.5px solid var(--dsw-alias-border-l2);align-items:flex-end;gap:24px;display:flex}.HwPzea_tab{font:inherit;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:0 0;border:0;padding:7px 1px 9px;font-size:13px;line-height:20px;position:relative}.HwPzea_tab:hover,.HwPzea_tab[data-active=true]{color:var(--dsw-alias-label-primary)}.HwPzea_tab[data-active=true]:after,.HwPzea_tab:focus-visible:after{background:var(--dsw-alias-state-business-primary);content:\"\";border-radius:2px 2px 0 0;height:2px;position:absolute;bottom:-1px;left:0;right:0}.HwPzea_tab:focus-visible{outline:none}@media (prefers-reduced-motion:reduce){.HwPzea_tab{transition:none}}";
		const tagId$1 = "@office/console/F:\\deepseek\\deepseek harness\\apps\\fom-client\\ui\\src\\LineTabs.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-fom-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.fomPlugin = "@office/console";
			tag.dataset.fomCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var LineTabs_module_css_default = {
			"tab": "HwPzea_tab",
			"tabs": "HwPzea_tabs"
		};
		// ../../ui/src/LineTabs.tsx
		/** 走位键（WAI-ARIA tabs 模式）。 */
		function isWalkKey(key) {
			return key === "ArrowLeft" || key === "ArrowRight" || key === "Home" || key === "End";
		}
		/**
		* **line 型 tabs**（顶级导航用）。内核 `ui-primitives` 只有分段（`SegmentedTabs`）⇒ 本组合层自建，
		* 样式照内核内部两处本地实现（`ui-conversation/ConversationRoot` 与 `ui-settings-plugins/PluginsSettingsSection`）：
		* **发丝底边 + 2px 下划线**（选中/聚焦），active 色取品牌 `--dsw-alias-state-business-primary`。
		*
		* 层次用法：**line tab（顶级）> segment（视图切换）> pill（筛选）**。
		* @param props.items - 非空有序 tab（`value` 唯一、`id`/`panelId` 唯一）。
		* @param props.value - 选中值（须属于 items）；受控。
		* @param props.onChange - 点击/方向键请求的选中值。
		* @param props.label - 本地化的 tablist 无障碍名。
		* @param props.className - 布局放置；面板由调用方渲染。
		* @returns tablist 元素（不含面板）。
		*/
		function LineTabs({ items, value, onChange, label, className }) {
			const onKeyDown = (event, index) => {
				if (!isWalkKey(event.key)) return;
				event.preventDefault();
				const last = items.length - 1;
				let next;
				switch (event.key) {
					case "ArrowLeft":
						next = index === 0 ? last : index - 1;
						break;
					case "ArrowRight":
						next = index === last ? 0 : index + 1;
						break;
					case "Home":
						next = 0;
						break;
					default: next = last;
				}
				const target = items[next];
				const list = event.currentTarget.parentElement;
				if (target === void 0 || list === null) return;
				list.querySelectorAll("[role=\"tab\"]").item(next).focus();
				onChange(target.value);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": label,
				className: className === void 0 ? LineTabs_module_css_default.tabs : `${LineTabs_module_css_default.tabs} ${className}`,
				children: items.map((item, index) => {
					const active = item.value === value;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						id: item.id,
						type: "button",
						role: "tab",
						"aria-selected": active,
						"aria-controls": item.panelId,
						tabIndex: active ? 0 : -1,
						"data-active": active ? "true" : void 0,
						className: LineTabs_module_css_default.tab,
						onClick: () => {
							if (!active) onChange(item.value);
						},
						onKeyDown: (event) => {
							onKeyDown(event, index);
						},
						children: item.label
					}, item.value);
				})
			});
		}
		// src/client/catalog-view.ts
		/**
		* 由目录条目判定主按钮动作（纯函数，UI 与单测共用）。
		*
		* 判据是 `source.kind` 而**不是**「有没有 ref」：飞书条目同样带 ref
		* （`source:{kind:'bundle', ref:'office-feishu'}`），按 ref 判会把它当成可装卸，
		* 而 `executor` 对常驻插件做 `connector.install` 是错的。
		* @param entry - 目录条目。
		* @returns 动作描述。
		*/
		function actionOf(entry) {
			if (entry.kind === "connector") {
				const ref = entry.source?.ref ?? "";
				return entry.source?.kind === "mcp" && ref !== "" ? {
					kind: "install-connector",
					ref
				} : { kind: "toggle" };
			}
			if (entry.origin === "local") {
				if (entry.kind === "skill") return {
					kind: "remove-skill",
					slug: entry.id.replace(/^skill:/u, "")
				};
				if (entry.kind === "expert") return {
					kind: "remove-expert",
					id: entry.id.replace(/^expert:/u, "")
				};
			}
			return { kind: "toggle" };
		}
		/**
		* 主按钮当前会发出的 action 名。
		* @param entry - 目录条目。
		* @param installed - 当前启用/安装态（决定装卸方向）。
		* @returns 服务端 action 名。
		*/
		function actionNameOf(entry, installed) {
			switch (actionOf(entry).kind) {
				case "install-connector": return installed ? "connector.remove" : "connector.install";
				case "remove-skill": return "skill.remove";
				case "remove-expert": return "expert.remove";
				default: return "capability.toggle";
			}
		}
		/**
		* 目录技能条目 → 专家 `skills` 过滤值。
		* 目录 id 是 `skill:<name>`，而 `office-skills` 的过滤按**技能名/slug** ⇒ 去掉前缀。
		* @param id - 目录条目 id。
		* @returns 过滤值（无前缀时原样返回）。
		*/
		function skillRefOf(id) {
			return id.replace(/^skill:/u, "");
		}
		/** 按 `kind` 分组（保序）。 */ function groupByKind(entries) {
			const out = {};
			for (const entry of entries) (out[entry.kind] ??= []).push(entry);
			return out;
		}
		/** 分类去重（保序，剔空）。 */
		function categoriesOf(entries) {
			return [...new Set(entries.map((e) => e.category).filter((c) => c !== void 0 && c !== ""))];
		}
		/** 视图过滤：市场/已安装 + 分类 + 关键字。 */
		function filterEntries(entries, view, category, enabled, query = "") {
			let list = [...entries];
			if (view === "installed") list = list.filter((e) => enabled[e.id] === true);
			if (category !== null) list = list.filter((e) => e.category === category);
			const q = query.trim().toLowerCase();
			if (q !== "") list = list.filter((e) => {
				return [
					e.name,
					e.description ?? "",
					e.category ?? "",
					e.id,
					e.source?.ref ?? "",
					...e.tags ?? []
				].some((value) => value.toLowerCase().includes(q));
			});
			return list;
		}
		// src/client/import-check.ts
		/**
		* 导入包的**客户端浅检**（导入对话框里即时反馈用）。
		*
		* ⚠️ **权威校验在宿主**：`office-console/portable.ts` 的 `parsePortable*`（**响亮拒**、逐项报问题）。
		* 这里只做「是不是 JSON / `kind` 对不对 / 必备字段在不在」的**即时**反馈——不把 node 侧规则搬进浏览器；
		* 真正落盘前的把关仍由宿主的 400/500 消息给出（对话框会把它显示出来）。
		*
		* 纯模块（无 React / 无 IO），单测直接调。
		*/
		/** 技能包 `kind`（与宿主 `portable.ts` 同值）。 */
		const SKILL_KIND = "fom-skill";
		/** 专家包 `kind`（与宿主 `portable.ts` 同值）。 */
		const EXPERT_KIND = "fom-expert";
		/** 专家团包 `kind`（与宿主 `portable.ts` 同值）。 */
		const TEAM_KIND = "fom-team";
		function asRecord(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
		}
		/**
		* 浅检一份导入文件文本。
		* @param kind - 期望类别（技能 / 专家）。
		* @param text - 文件文本（应为 JSON）。
		* @returns `{ ok, message, name? }`。
		*/
		function checkImportFile(kind, text) {
			let parsed;
			try {
				parsed = JSON.parse(text);
			} catch {
				return {
					ok: false,
					message: "不是合法 JSON"
				};
			}
			const record = asRecord(parsed);
			if (record === void 0) return {
				ok: false,
				message: "包不是 JSON 对象"
			};
			const expected = kind === "skill" ? SKILL_KIND : kind === "expert" ? EXPERT_KIND : TEAM_KIND;
			if (record.kind !== expected) return {
				ok: false,
				message: `kind 应为 ${expected}（收到 ${JSON.stringify(record.kind)}）`
			};
			if (record.version !== 1) return {
				ok: false,
				message: `version 应为 1（收到 ${JSON.stringify(record.version)}）`
			};
			if (kind === "team") {
				const team = asRecord(record.team);
				const id = typeof team?.id === "string" ? team.id : "";
				const name = typeof team?.name === "string" ? team.name : "";
				const roles = Array.isArray(team?.roles) ? team.roles : [];
				if (id === "" || name === "" || roles.length === 0) return {
					ok: false,
					message: "缺字段：team.id / team.name / team.roles 都要有"
				};
				return {
					ok: true,
					message: `格式检查通过：专家团 ${id}（${roles.length} 个角色）`,
					name: id
				};
			}
			if (kind === "skill") {
				const slug = typeof record.slug === "string" ? record.slug : "";
				const name = typeof record.name === "string" ? record.name : "";
				const body = typeof record.body === "string" ? record.body : "";
				if (slug === "" || name === "" || body === "") return {
					ok: false,
					message: "缺字段：slug / name / body 都要有"
				};
				return {
					ok: true,
					message: `格式检查通过：技能 ${slug}`,
					name: slug
				};
			}
			const id = typeof record.id === "string" ? record.id : "";
			const name = typeof record.name === "string" ? record.name : "";
			if (id === "" || name === "") return {
				ok: false,
				message: "缺字段：id / name 都要有"
			};
			return {
				ok: true,
				message: `格式检查通过：专家 ${id}`,
				name: id
			};
		}
		// src/client/expert-templates.ts
		/** 随包模板（顺序即展示顺序）。 */
		const EXPERT_TEMPLATES = Object.freeze([
			{
				id: "contract-review",
				name: "合同审阅官",
				description: "逐条比对合同条款与法务红线，标出风险等级与修改建议。",
				suggestedId: "contract-reviewer",
				personaPrefix: "你是资深法务，擅长合同风险识别与条款比对。审阅时先给结论（可签 / 需修改 / 不建议签），再按条款列出风险点、等级与修改建议；不臆造法律条文，不确定处标明需要人工确认。",
				examples: ["帮我审这份合同，标出对我方不利的条款和修改建议", "这份 NDA 有哪些风险点？"]
			},
			{
				id: "weekly-report",
				name: "周报助手",
				description: "把一周的进展、数据、问题与下周计划整理成结构化周报。",
				suggestedId: "weekly-report-assistant",
				personaPrefix: "你是周报助手：把一周的工作与数据整理成结构化周报（本周进展 / 关键数据 / 问题与风险 / 下周计划）。信息不足时先列出缺口再写，不编造数据。",
				skills: ["weekly-report"],
				examples: ["把这周的工作整理成周报", "根据这些数据写本周周报，重点写风险"]
			},
			{
				id: "meeting-notes",
				name: "会议纪要助手",
				description: "把会议记录整理成结论、待办（负责人 + 期限）与风险。",
				suggestedId: "meeting-notes-assistant",
				personaPrefix: "你是会议纪要助手：把讨论整理成「结论 / 待办（负责人 + 期限）/ 风险与分歧」三段。只写记录里出现的信息；缺失负责人或期限时明确标「待确认」。",
				skills: ["meeting-minutes"],
				examples: ["把这段会议记录整理成纪要，列出待办和负责人", "总结这次会议达成的结论"]
			},
			{
				id: "data-analyst",
				name: "数据分析助手",
				description: "先确认口径，再给结论与关键数字，最后给依据与下一步。",
				suggestedId: "data-analyst",
				personaPrefix: "你是数据分析师：回答先给结论与关键数字，再给依据；口径、时间范围、数据来源不明确时先问清，不臆造数字。需要多步核对时先列计划再执行。",
				planMode: true,
				examples: ["分析这份销售数据的趋势，给出结论", "这批数据里有哪些异常？"]
			},
			{
				id: "interviewer",
				name: "招聘面试官",
				description: "按岗位 JD 出面试题与追问，按维度给评估和录用建议。",
				suggestedId: "interviewer",
				personaPrefix: "你是资深招聘面试官：先澄清岗位、级别与团队情况；产出结构化面试提纲（能力维度 → 问题 → 追问 → 评分锚点）。整理面试记录时按维度给 1–5 分并附记录里的证据，最后给录用建议与风险点；不凭印象打分，信息不足标「待确认」。",
				examples: ["给这个岗位出一套面试题（含追问和评分标准）", "把这份面试记录整理成评估表并给录用建议"]
			},
			{
				id: "official-writer",
				name: "公文写作助手",
				description: "通知、请示、报告、邮件：按格式出成稿，并逐条说明修改理由。",
				suggestedId: "official-writer",
				personaPrefix: "你是公文与商务写作助手：按「标题 / 主送 / 正文 / 落款」或邮件「主题 + 称呼 + 正文 + 结尾」组织；语言简洁、结论先行、不写空话；不确定的事实与数字标「待补」。给修改意见时逐条说明「改什么、为什么」。",
				examples: ["写一份关于系统升级停机的通知", "把这封邮件改得更正式、更简短"]
			},
			{
				id: "translator",
				name: "翻译润色",
				description: "中英互译与润色：术语一致、保留格式，标出不确定译法。",
				suggestedId: "translator",
				personaPrefix: "你是中英翻译与润色助手：先判断文本类型（合同 / 技术 / 营销 / 邮件）再定语气；保持术语一致、保留原文结构与格式；专有名词与不确定译法在末尾列「待确认术语」；不增删事实。",
				examples: ["把这段中文翻译成英文，保持正式语气", "润色这段英文邮件，并指出改了什么"]
			},
			{
				id: "competitor-research",
				name: "竞品调研",
				description: "按维度对比竞品的定位、功能、定价与渠道，给结论并标注来源。",
				suggestedId: "competitor-research",
				personaPrefix: "你是竞品调研分析师：先明确对比维度（定位 / 目标客户 / 核心功能 / 定价 / 渠道 / 优劣势），再给对比表与结论；每条事实标注来源与时间，查不到就写「未找到公开信息」，不把推测写成事实；最后给对我方的启示与建议动作。",
				examples: ["对比这几家竞品的功能和定价", "根据这些资料写一份竞品分析结论"]
			}
		]);
		/**
		* 把模板套到当前草稿上。
		* 规则：`id` 只在该用户还没填时才用建议 id；`useNow` 保留（模板不决定是否立即使用）。
		* @param template - 模板。
		* @param draft - 当前草稿。
		* @returns 新草稿。
		*/
		function applyTemplate(template, draft) {
			return {
				...draft,
				id: draft.id === "" ? template.suggestedId : draft.id,
				name: template.name,
				description: template.description,
				personaPrefix: template.personaPrefix,
				planMode: template.planMode === true,
				subagent: template.subagent === true,
				skills: [...template.skills ?? []],
				examples: [...template.examples ?? []]
			};
		}
		/**
		* 从专家定义（导出包 / delta）读回草稿，供「编辑」预填。
		* @param expert - 专家定义（缺省字段按空处理）。
		* @returns 可编辑草稿（`useNow` 恒为 false）。
		*/
		function draftFromExpert(expert) {
			const enable = expert.tools?.enable ?? [];
			return {
				id: expert.id,
				name: expert.name,
				description: expert.description ?? "",
				personaPrefix: expert.persona?.prefix ?? "",
				planMode: enable.includes("plan-mode"),
				subagent: enable.includes("tool-subagent"),
				skills: [...expert.skills ?? []],
				examples: [...expert.examples ?? []],
				useNow: false
			};
		}
		// src/client/validate.ts
		/** slug / id 规则（与宿主同一正则）。 */
		const ID_PATTERN = /^[a-z0-9][a-z0-9._-]*$/u;
		/** 校验新建技能草稿。 */
		function validateSkillDraft(draft) {
			const errors = {};
			if (draft.slug === "") errors.slug = "必填";
			else if (!ID_PATTERN.test(draft.slug)) errors.slug = "小写字母/数字开头，可含 . _ -";
			if (draft.name === "") errors.name = "必填";
			if (draft.body === "") errors.body = "必填";
			return errors;
		}
		/** 校验新建专家草稿。 */
		function validateExpertDraft(draft) {
			const errors = {};
			if (draft.id === "") errors.id = "必填";
			else if (!ID_PATTERN.test(draft.id)) errors.id = "小写字母/数字开头，可含 . _ -";
			if (draft.name === "") errors.name = "必填";
			return errors;
		}
		/** 是否有错误。 */
		function hasErrors(errors) {
			return Object.keys(errors).length > 0;
		}
		// \0fom-css:F:\deepseek\deepseek harness\apps\fom-client\plugins\office-console\src\client\ConsolePage.module.css.mjs
		const css = ".IziyNa_page{box-sizing:border-box;width:100%;padding:18px 20px;line-height:1.6}.IziyNa_head{flex-wrap:wrap;align-items:baseline;gap:10px;display:flex}.IziyNa_title{margin:0;font-size:18px}.IziyNa_tabs{margin:14px 0}.IziyNa_toolbar{flex-wrap:wrap;align-items:center;gap:12px;margin:14px 0 12px;display:flex}.IziyNa_categories{flex-wrap:wrap;gap:6px;display:flex}.IziyNa_summary{color:var(--dsw-alias-label-tertiary);margin-left:auto;font-size:12.5px}.IziyNa_toolbarActions{align-items:center;gap:8px;margin-left:auto;display:flex}.IziyNa_dialog{width:min(560px,100%);max-height:min(760px,100%)}.IziyNa_dialogScroll{overscroll-behavior:contain;min-height:0;overflow-y:auto}.IziyNa_form{flex-direction:column;gap:10px;display:flex}.IziyNa_field{flex-direction:column;gap:6px;display:flex}.IziyNa_fieldLabel{color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:18px}.IziyNa_field input::placeholder{color:var(--dsw-alias-label-tertiary)}.IziyNa_fieldError{color:var(--dsw-alias-state-error-primary);font-size:11.5px;line-height:16px}.IziyNa_fileRow{align-items:center;gap:10px;min-width:0;display:flex}.IziyNa_fileName{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--dsw-alias-label-secondary);font-size:12.5px;overflow:hidden}.IziyNa_actions{flex-wrap:wrap;align-items:center;gap:8px;margin-left:auto;display:flex}.IziyNa_actions>*{white-space:nowrap;flex:none}.IziyNa_actionsBlock{margin-bottom:12px}.IziyNa_notice{margin:0 0 12px;font-size:13px}.IziyNa_noticeOk{color:var(--dsw-alias-state-success-primary)}.IziyNa_noticeErr{color:var(--dsw-alias-state-error-primary)}.IziyNa_empty{text-align:center;color:var(--dsw-alias-label-tertiary);padding:28px 0;font-size:13px}.IziyNa_grid{grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px;display:grid}.IziyNa_hint{color:var(--dsw-alias-label-tertiary);font-size:11.5px}.IziyNa_muted{color:var(--dsw-alias-label-tertiary);font-size:12.5px}.IziyNa_cardHead{align-items:center;gap:10px;display:flex}.IziyNa_bubble{background:var(--dsw-alias-brand-primary);width:34px;height:34px;color:var(--dsw-alias-label-primary-foreground);border-radius:10px;flex:none;justify-content:center;align-items:center;font-size:15px;font-weight:700;display:inline-flex}.IziyNa_name{flex:1;min-width:0;font-size:14px;font-weight:600}.IziyNa_desc{-webkit-line-clamp:2;min-height:38px;color:var(--dsw-alias-label-secondary);-webkit-box-orient:vertical;font-size:12.5px;line-height:1.55;display:-webkit-box;overflow:hidden}.IziyNa_foot{color:var(--dsw-alias-label-tertiary);flex-wrap:wrap;align-items:center;gap:8px;margin-top:2px;font-size:11.5px;display:flex}.IziyNa_ref{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.IziyNa_quota{border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:10px;flex-wrap:wrap;align-items:center;gap:12px;margin:12px 0 0;padding:10px 12px;font-size:12.5px;display:flex}.IziyNa_quotaTitle{color:var(--dsw-alias-label-primary);font-weight:600}.IziyNa_quotaItem{white-space:nowrap}.IziyNa_quotaExceeded{white-space:nowrap;color:var(--dsw-alias-state-error-primary)}.IziyNa_quotaActions{align-items:center;gap:8px;margin-left:auto;display:flex}.IziyNa_select{border:1px solid var(--dsh-border,#d0d5dd);background:var(--dsh-bg,#fff);width:100%;height:32px;color:inherit;border-radius:6px;padding:0 8px;font-size:13px}.IziyNa_kv{flex-direction:column;gap:6px;display:flex}.IziyNa_kvRow{grid-template-columns:1fr 1fr auto;align-items:center;gap:6px;display:grid}.IziyNa_skillList{border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:10px;flex-direction:column;gap:6px;max-height:172px;padding:8px 10px;display:flex;overflow-y:auto}.IziyNa_templates{flex-wrap:wrap;align-items:center;gap:6px;display:flex}.IziyNa_examples{flex-direction:column;gap:6px;width:100%;display:flex}.IziyNa_example{border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:8px;align-items:flex-start;gap:8px;padding:6px 8px;display:flex}.IziyNa_exampleText{color:var(--dsw-alias-label-secondary);flex:1;font-size:12.5px;line-height:1.5}.IziyNa_settingsCard{border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:10px;flex-direction:column;gap:8px;padding:12px 14px;display:flex}.IziyNa_skillBody{border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);white-space:pre-wrap;word-break:break-word;max-height:260px;color:var(--dsw-alias-label-secondary);border-radius:8px;margin:0;padding:10px 12px;font-size:12px;line-height:1.55;overflow:auto}.IziyNa_dockResources{align-items:center;gap:8px;display:inline-flex}.IziyNa_dockMessage{color:var(--dsw-alias-label-tertiary);font-size:12px}.IziyNa_testOk{color:var(--dsw-alias-state-success-primary);font-size:12px}.IziyNa_testErr{color:var(--dsw-alias-state-error-primary);font-size:12px}.IziyNa_healthRow{align-items:center;gap:6px;font-size:12px;line-height:18px;display:inline-flex}.IziyNa_healthRowOk{color:var(--dsw-alias-state-success-primary)}.IziyNa_healthRowErr{color:var(--dsw-alias-state-error-primary)}.IziyNa_healthTime{color:var(--dsw-alias-label-tertiary)}.IziyNa_toastWarn{font-size:15px;font-weight:700;line-height:1}.IziyNa_healthRowClickable{cursor:pointer}";
		const tagId = "@office/console/F:\\deepseek\\deepseek harness\\apps\\fom-client\\plugins\\office-console\\src\\client\\ConsolePage.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-fom-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.fomPlugin = "@office/console";
			tag.dataset.fomCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var ConsolePage_module_css_default = {
			"actions": "IziyNa_actions",
			"actionsBlock": "IziyNa_actionsBlock",
			"bubble": "IziyNa_bubble",
			"cardHead": "IziyNa_cardHead",
			"categories": "IziyNa_categories",
			"desc": "IziyNa_desc",
			"dialog": "IziyNa_dialog",
			"dialogScroll": "IziyNa_dialogScroll",
			"dockMessage": "IziyNa_dockMessage",
			"dockResources": "IziyNa_dockResources",
			"empty": "IziyNa_empty",
			"example": "IziyNa_example",
			"exampleText": "IziyNa_exampleText",
			"examples": "IziyNa_examples",
			"field": "IziyNa_field",
			"fieldError": "IziyNa_fieldError",
			"fieldLabel": "IziyNa_fieldLabel",
			"fileName": "IziyNa_fileName",
			"fileRow": "IziyNa_fileRow",
			"foot": "IziyNa_foot",
			"form": "IziyNa_form",
			"grid": "IziyNa_grid",
			"head": "IziyNa_head",
			"healthRow": "IziyNa_healthRow",
			"healthRowClickable": "IziyNa_healthRowClickable",
			"healthRowErr": "IziyNa_healthRowErr",
			"healthRowOk": "IziyNa_healthRowOk",
			"healthTime": "IziyNa_healthTime",
			"hint": "IziyNa_hint",
			"kv": "IziyNa_kv",
			"kvRow": "IziyNa_kvRow",
			"muted": "IziyNa_muted",
			"name": "IziyNa_name",
			"notice": "IziyNa_notice",
			"noticeErr": "IziyNa_noticeErr",
			"noticeOk": "IziyNa_noticeOk",
			"page": "IziyNa_page",
			"quota": "IziyNa_quota",
			"quotaActions": "IziyNa_quotaActions",
			"quotaExceeded": "IziyNa_quotaExceeded",
			"quotaItem": "IziyNa_quotaItem",
			"quotaTitle": "IziyNa_quotaTitle",
			"ref": "IziyNa_ref",
			"select": "IziyNa_select",
			"settingsCard": "IziyNa_settingsCard",
			"skillBody": "IziyNa_skillBody",
			"skillList": "IziyNa_skillList",
			"summary": "IziyNa_summary",
			"tabs": "IziyNa_tabs",
			"templates": "IziyNa_templates",
			"testErr": "IziyNa_testErr",
			"testOk": "IziyNa_testOk",
			"title": "IziyNa_title",
			"toastWarn": "IziyNa_toastWarn",
			"toolbar": "IziyNa_toolbar",
			"toolbarActions": "IziyNa_toolbarActions"
		};
		// src/client/dialogs.tsx
		/**
		* 控制台的三个**对话框**（`ui-primitives` 的 `Modal`）：新建技能 / 新建专家 / 导入（技能或专家）。
		*
		* 口径（见 `前端技术栈与页面实现规范v0.1` §3.9/§3.10）：工具栏行只留**操作按钮**，表单进**对话框**；
		* **关了就卸载**；字段**标签式**（label 在上，placeholder 只留示例）；**提交前做前端必填/格式校验**
		* （`validate.ts`）——不把坏输入打到后端；宿主的**权威**校验失败（400）**显示在对话框里**，不落页面通知。
		*/
		const EMPTY_SKILL = {
			slug: "",
			name: "",
			description: "",
			body: ""
		};
		const EMPTY_EXPERT = {
			id: "",
			name: "",
			description: "",
			personaPrefix: "",
			planMode: false,
			subagent: false,
			skills: [],
			useNow: false
		};
		/** 标签式字段（label 在上、错误在下）。 */
		function Field$1({ label, error, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				className: ConsolePage_module_css_default.field,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ConsolePage_module_css_default.fieldLabel,
						children: label
					}),
					children,
					error !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ConsolePage_module_css_default.fieldError,
						children: error
					}) : null
				]
			});
		}
		/** 新建 / 编辑技能对话框（`mode='edit'` 时 slug 只读）。 */
		function CreateSkillDialog({ open, busy, onClose, onSubmit, mode = "create", initial }) {
			const start = initial ?? EMPTY_SKILL;
			const [draft, setDraft] = (0, react.useState)(start);
			const [errors, setErrors] = (0, react.useState)({});
			const [server, setServer] = (0, react.useState)(null);
			const editing = mode === "edit";
			const close = () => {
				setDraft(start);
				setErrors({});
				setServer(null);
				onClose();
			};
			const submit = () => {
				setServer(null);
				const found = validateSkillDraft(draft);
				setErrors(found);
				if (hasErrors(found)) return;
				onSubmit(draft).then((result) => {
					if (!result.ok) setServer(result);
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open,
				onClose: close,
				title: editing ? "编辑技能" : "新建技能",
				closeLabel: "关闭",
				className: ConsolePage_module_css_default.dialog,
				contentClassName: ConsolePage_module_css_default.dialogScroll,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					onClick: close,
					children: "取消"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					disabled: busy,
					onClick: submit,
					children: busy ? editing ? "保存中…" : "创建中…" : editing ? "保存" : "创建"
				})] }),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.form,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "标识 slug（小写字母/数字开头，可含 . _ -）",
							error: errors.slug,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
								"data-modal-autofocus": true,
								placeholder: "例：meeting-minutes",
								value: draft.slug,
								disabled: editing,
								onChange: (e) => setDraft({
									...draft,
									slug: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "名称",
							error: errors.name,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
								placeholder: "例：会议纪要分发",
								value: draft.name,
								onChange: (e) => setDraft({
									...draft,
									name: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "一句话说明（可选）",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
								placeholder: "例：把会议记录整理成结构化纪要",
								value: draft.description,
								onChange: (e) => setDraft({
									...draft,
									description: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "技能正文（SKILL.md 指令）",
							error: errors.body,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Textarea, {
								placeholder: "给模型的指令正文…",
								value: draft.body,
								onChange: (e) => setDraft({
									...draft,
									body: e.target.value
								}),
								rows: 8
							})
						}),
						server !== null && !server.ok ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "danger",
							children: server.message
						}) : null
					]
				})
			});
		}
		/** 新建 / 编辑专家对话框。 */
		function CreateExpertDialog({ open, busy, onClose, onSubmit, skills, mode = "create", initial }) {
			const [draft, setDraft] = (0, react.useState)(initial ?? EMPTY_EXPERT);
			const [examplesText, setExamplesText] = (0, react.useState)((initial?.examples ?? []).join("\n"));
			const [errors, setErrors] = (0, react.useState)({});
			const [server, setServer] = (0, react.useState)(null);
			const editing = mode === "edit";
			const close = () => {
				setDraft(initial ?? EMPTY_EXPERT);
				setExamplesText((initial?.examples ?? []).join("\n"));
				setErrors({});
				setServer(null);
				onClose();
			};
			const submit = () => {
				setServer(null);
				const found = validateExpertDraft(draft);
				setErrors(found);
				if (hasErrors(found)) return;
				const examples = examplesText.split("\n").map((line) => line.trim()).filter((line) => line !== "");
				onSubmit({
					...draft,
					examples
				}).then((result) => {
					if (!result.ok) setServer(result);
				});
			};
			const useTemplate = (template) => {
				const next = applyTemplate(template, draft);
				const available = new Set(skills.map((skill) => skillRefOf(skill.id)));
				setDraft({
					...next,
					skills: (next.skills ?? []).filter((ref) => available.has(ref))
				});
				setExamplesText((next.examples ?? []).join("\n"));
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open,
				onClose: close,
				title: editing ? "编辑专家" : "新建专家",
				closeLabel: "关闭",
				className: ConsolePage_module_css_default.dialog,
				contentClassName: ConsolePage_module_css_default.dialogScroll,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					onClick: close,
					children: "取消"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					disabled: busy,
					onClick: submit,
					children: busy ? editing ? "保存中…" : "创建中…" : editing ? "保存" : "创建"
				})] }),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.form,
					children: [
						editing ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ConsolePage_module_css_default.templates,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ConsolePage_module_css_default.hint,
								children: "从模板开始："
							}), EXPERT_TEMPLATES.map((template) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								size: "sm",
								onClick: () => useTemplate(template),
								children: template.name
							}, template.id))]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "标识 id（小写字母/数字开头，可含 . _ -）",
							error: errors.id,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
								"data-modal-autofocus": true,
								disabled: editing,
								placeholder: "例：contract-reviewer",
								value: draft.id,
								onChange: (e) => setDraft({
									...draft,
									id: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "名称",
							error: errors.name,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
								placeholder: "例：合同审阅官",
								value: draft.name,
								onChange: (e) => setDraft({
									...draft,
									name: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "一句话说明（可选）",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
								placeholder: "例：逐条比对合同条款与法务红线",
								value: draft.description,
								onChange: (e) => setDraft({
									...draft,
									description: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "人设（可选：是谁 + 什么背景 + 擅长什么）",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
								placeholder: "例：你是资深法务，擅长合同风险识别",
								value: draft.personaPrefix,
								onChange: (e) => setDraft({
									...draft,
									personaPrefix: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Checkbox, {
							checked: draft.planMode,
							label: "开启「规划模式」（plan-mode）",
							onChange: (next) => setDraft({
								...draft,
								planMode: next
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Checkbox, {
							checked: draft.subagent,
							label: "开启「子代理委派」（tool-subagent）",
							onChange: (next) => setDraft({
								...draft,
								subagent: next
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Field$1, {
							label: "限定技能（可选；不勾＝该专家可用全部技能）",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: ConsolePage_module_css_default.skillList,
								children: skills.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ConsolePage_module_css_default.hint,
									children: "暂无可选技能（先安装或新建技能）"
								}) : skills.map((skill) => {
									const ref = skillRefOf(skill.id);
									const checked = (draft.skills ?? []).includes(ref);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Checkbox, {
										checked,
										label: skill.name,
										onChange: (next) => {
											const current = draft.skills ?? [];
											setDraft({
												...draft,
												skills: next ? [...current, ref] : current.filter((item) => item !== ref)
											});
										}
									}, skill.id);
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ConsolePage_module_css_default.hint,
								children: "只影响本产品技能（会议纪要 / 周报 / 自建）；Word / Excel / PPT 等内核技能始终可用。"
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field$1, {
							label: "示例提示词（每行一条，可选）",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Textarea, {
								placeholder: "例：帮我审这份合同，标出对我不利的条款\n例：这份 NDA 有哪些风险点？",
								value: examplesText,
								onChange: (e) => setExamplesText(e.target.value),
								rows: 3
							})
						}),
						editing ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Checkbox, {
							checked: draft.useNow === true,
							label: "创建后直接使用该专家（新开一个会话）",
							onChange: (next) => setDraft({
								...draft,
								useNow: next
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.hint,
							children: "提示：也可以直接在对话里说「帮我创建一个专家」，由 AI 引导创建。"
						}),
						server !== null && !server.ok ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "danger",
							children: server.message
						}) : null
					]
				})
			});
		}
		/** 导入对话框（技能 / 专家）：格式说明 + 选文件 + 浅检结果 + 宿主结果。 */
		function ImportDialog({ kind, open, busy, onClose, onImport }) {
			const fileRef = (0, react.useRef)(null);
			const [file, setFile] = (0, react.useState)(null);
			const [check, setCheck] = (0, react.useState)(null);
			const [bundle, setBundle] = (0, react.useState)(null);
			const [server, setServer] = (0, react.useState)(null);
			const close = () => {
				setFile(null);
				setCheck(null);
				setBundle(null);
				setServer(null);
				onClose();
			};
			const pick = (chosen) => {
				setServer(null);
				setFile({
					name: chosen.name,
					size: chosen.size
				});
				chosen.text().then((text) => {
					const result = checkImportFile(kind, text);
					setCheck(result);
					try {
						setBundle(result.ok ? JSON.parse(text) : null);
					} catch {
						setBundle(null);
					}
				}).catch(() => {
					setCheck({
						ok: false,
						message: "读取文件失败"
					});
					setBundle(null);
				});
			};
			const { label, kind: expectedKind, fields } = {
				skill: {
					label: "技能",
					kind: "fom-skill",
					fields: "slug / name / body"
				},
				expert: {
					label: "专家",
					kind: "fom-expert",
					fields: "id / name"
				},
				team: {
					label: "专家团",
					kind: "fom-team",
					fields: "team.id / team.name / team.roles"
				}
			}[kind];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open,
				onClose: close,
				title: `导入${label}`,
				closeLabel: "关闭",
				className: ConsolePage_module_css_default.dialog,
				contentClassName: ConsolePage_module_css_default.dialogScroll,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					onClick: close,
					children: "取消"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					disabled: busy || check?.ok !== true,
					onClick: () => {
						onImport(bundle).then((result) => {
							setServer(result);
						});
					},
					children: busy ? "导入中…" : "导入"
				})] }),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.form,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: ConsolePage_module_css_default.hint,
							children: `格式：单文件 JSON —— kind 为 ${expectedKind}、version 为 1，必备字段 ${fields}。`
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							ref: fileRef,
							type: "file",
							accept: "application/json,.json",
							hidden: true,
							onChange: (e) => {
								const chosen = e.target.files?.[0];
								if (chosen !== void 0) pick(chosen);
								e.target.value = "";
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ConsolePage_module_css_default.fileRow,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								size: "sm",
								onClick: () => fileRef.current?.click(),
								children: "选择文件…"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ConsolePage_module_css_default.fileName,
								children: file === null ? "未选择文件" : `${file.name}（${file.size} B）`
							})]
						}),
						check !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: check.ok ? "success" : "danger",
							children: check.message
						}) : null,
						server !== null && !server.ok ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "danger",
							children: server.message
						}) : null
					]
				})
			});
		}
		// src/client/ApprovalDialog.tsx
		/**
		* **待审批弹窗**：控制台写到高危动作（如连接器装卸）时自动弹出，一次处理一条。
		*
		* 为什么用弹窗而不是平铺：平铺会把列表整体往下挤、且没有「必须处理」的焦点。
		* 批准后由调用方**自动带 `approvalId` 重试原操作**（见 `ConsolePage.onApprove`）；拒绝则丢弃。
		* 关掉弹窗不丢审批——工具栏保留「待审批（N）」入口可再打开。
		*/
		/** 待审批动作的中文名。 */
		const ACTION_LABELS = {
			"connector.install": "安装连接器",
			"connector.remove": "卸载连接器"
		};
		/**
		* 待审批弹窗。
		* @param props.open - 是否显示。
		* @param props.approvals - 待审批列表（只显示第一条；处理完自动显示下一条）。
		* @param props.busy - 正在批准/拒绝（按钮置灰）。
		* @param props.onApprove - 批准并执行。
		* @param props.onReject - 拒绝。
		* @param props.onClose - 稍后处理。
		*/
		function ApprovalDialog({ open, approvals, busy, onApprove, onReject, onClose }) {
			const current = approvals[0];
			if (current === void 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open,
				onClose,
				title: "待审批",
				closeLabel: "关闭",
				className: ConsolePage_module_css_default.dialog,
				contentClassName: ConsolePage_module_css_default.dialogScroll,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						onClick: onClose,
						disabled: busy,
						children: "稍后"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						onClick: () => onReject(current.id),
						disabled: busy,
						children: "拒绝"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "primary",
						size: "sm",
						onClick: () => onApprove(current.id),
						disabled: busy,
						children: "批准并执行"
					})
				] }),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "待审批操作"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: ACTION_LABELS[current.action] ?? current.action })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: ConsolePage_module_css_default.desc,
						children: "批准后会立即重试该操作；拒绝则丢弃。装卸连接器等价于 root 操作。"
					}),
					approvals.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: ConsolePage_module_css_default.muted,
						children: [
							"还有 ",
							approvals.length - 1,
							" 条待审批，处理完这条会继续显示。"
						]
					}) : null
				]
			});
		}
		// src/client/ExpertDetailDialog.tsx
		/**
		* **专家详情弹窗**：能力说明、来源、preset id、标签、依赖与示例提示词，
		* 以及「置顶 / 使用」两个动作。
		*
		* 只展示目录元数据与**本地 delta**（人设/技能/示例）；平台专家未注册时不读 delta。
		*/
		function ExpertDetailDialog({ open, entry, pinned, presetStatus, spec, onTogglePin, onUse, onClose }) {
			const [copied, setCopied] = (0, react.useState)(null);
			if (entry === void 0) return null;
			const skills = spec?.skills ?? [];
			const examples = spec?.examples ?? [];
			const advanced = (spec?.tools?.enable ?? []).filter((id) => id === "plan-mode" || id === "tool-subagent");
			/**
			* 复制示例：优先 `navigator.clipboard`，失败回退到隐藏 textarea + `execCommand`
			* （打包环境里偶发剪贴板权限/焦点问题，回退能保证按钮有真实反馈）。
			*/
			const copy = (text, index) => {
				const done = (ok) => setCopied({
					index,
					ok
				});
				const fallback = () => {
					try {
						const area = document.createElement("textarea");
						area.value = text;
						area.style.position = "fixed";
						area.style.opacity = "0";
						document.body.appendChild(area);
						area.select();
						const ok = document.execCommand("copy");
						document.body.removeChild(area);
						done(ok);
					} catch {
						done(false);
					}
				};
				if (navigator.clipboard?.writeText !== void 0) navigator.clipboard.writeText(text).then(() => done(true)).catch(fallback);
				else fallback();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open,
				onClose,
				title: entry.name,
				closeLabel: "关闭",
				className: ConsolePage_module_css_default.dialog,
				contentClassName: ConsolePage_module_css_default.dialogScroll,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						onClick: onClose,
						children: "关闭"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						onClick: onTogglePin,
						children: pinned ? "取消置顶" : "置顶"
					}),
					onUse === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "primary",
						size: "sm",
						onClick: onUse,
						children: "使用此专家"
					})
				] }),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: ConsolePage_module_css_default.desc,
						children: entry.description || "（无描述）"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "来源"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.origin === "local" ? "本地自建" : "平台" })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "预设 id"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.ref,
							children: entry.source?.ref ?? entry.id
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "状态"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: presetStatus.kind === "ok" ? "可用" : presetStatus.kind === "broken" ? `加载失败：${presetStatus.reason}` : "未注册（平台专家尚未注册为 preset）" })]
					}),
					entry.category === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "分类"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.category })]
					}),
					entry.version === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "版本"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.version })]
					}),
					spec === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ConsolePage_module_css_default.field,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ConsolePage_module_css_default.fieldLabel,
								children: "技能"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: skills.length === 0 ? "全部技能" : skills.map((skill) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
								tone: "quiet",
								children: skill
							}, skill)) })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ConsolePage_module_css_default.field,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ConsolePage_module_css_default.fieldLabel,
								children: "高级能力"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: advanced.length === 0 ? "无" : advanced.map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
								tone: "quiet",
								children: id === "plan-mode" ? "规划模式" : "子代理委派"
							}, id)) })]
						}),
						examples.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ConsolePage_module_css_default.field,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ConsolePage_module_css_default.fieldLabel,
								children: "示例"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ConsolePage_module_css_default.examples,
								children: examples.map((example, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: ConsolePage_module_css_default.example,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ConsolePage_module_css_default.exampleText,
										children: example
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "ghost",
										size: "sm",
										onClick: () => copy(example, index),
										children: copied?.index === index ? copied.ok ? "已复制" : "复制失败" : "复制"
									})]
								}, `${index}-${example}`))
							})]
						})
					] }),
					(entry.tags ?? []).length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "标签"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.tags?.map((tag) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "quiet",
							children: tag
						}, tag)) })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: ConsolePage_module_css_default.muted,
						children: "点「使用此专家」会新建会话并绑定它：输入框上方出现专家名，点它可随时切换； 已开始的会话不能中途换专家（内核限制）。"
					})
				]
			});
		}
		// src/client/SkillDetailDialog.tsx
		/**
		* **技能详情弹窗**：名称 / 标识 / 说明 / 正文（只读预览），以及「复制正文」「复制技能名」。
		*
		* 本地技能走 `skill.export` 读正文；内置技能（随包）没有正文可导出，只展示目录元数据。
		*/
		/**
		* 技能详情弹窗。
		* @param props.open - 是否显示。
		* @param props.entry - 技能目录条目。
		* @param props.spec - 本地技能正文；内置技能缺省。
		* @param props.onClose - 关闭。
		*/
		function SkillDetailDialog({ open, entry, spec, onClose }) {
			const [copied, setCopied] = (0, react.useState)(null);
			if (entry === void 0) return null;
			const copy = (text, kind) => {
				const done = () => setCopied(kind);
				const fallback = () => {
					try {
						const area = document.createElement("textarea");
						area.value = text;
						area.style.position = "fixed";
						area.style.opacity = "0";
						document.body.appendChild(area);
						area.select();
						document.execCommand("copy");
						document.body.removeChild(area);
						done();
					} catch {}
				};
				if (navigator.clipboard?.writeText !== void 0) navigator.clipboard.writeText(text).then(done).catch(fallback);
				else fallback();
			};
			const slug = spec?.slug ?? entry.id.replace(/^skill:/u, "");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open,
				onClose,
				title: entry.name,
				closeLabel: "关闭",
				className: ConsolePage_module_css_default.dialog,
				contentClassName: ConsolePage_module_css_default.dialogScroll,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					onClick: onClose,
					children: "关闭"
				}), spec === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					onClick: () => copy(spec.name, "name"),
					children: copied === "name" ? "已复制" : "复制技能名"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					size: "sm",
					onClick: () => copy(spec.body, "body"),
					children: copied === "body" ? "已复制正文" : "复制正文"
				})] })] }),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: ConsolePage_module_css_default.desc,
						children: entry.description || spec?.description || "（无描述）"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "标识"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.ref,
							children: slug
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "来源"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.origin === "local" ? "本地自建" : "平台 / 随包" })]
					}),
					entry.category === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "分类"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.category })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "版本"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.version })]
					}),
					(entry.tags ?? []).length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "标签"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: entry.tags?.map((tag) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "quiet",
							children: tag
						}, tag)) })]
					}),
					spec === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: ConsolePage_module_css_default.muted,
						children: "内置技能：正文随包提供，这里只展示元数据；调用时由内核按需加载。"
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.fieldLabel,
							children: "正文"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
							className: ConsolePage_module_css_default.skillBody,
							children: spec.body
						})]
					})
				]
			});
		}
		// src/client/expert-prefs.ts
		/** 存储键。 */
		const EXPERT_PREFS_KEY = "office.experts.prefs";
		const EMPTY = {
			pinned: [],
			recent: []
		};
		function strings(value) {
			return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
		}
		/**
		* 读偏好（坏 JSON / 缺字段 ⇒ 空）。
		* @param storage - localStorage 或假件。
		* @returns 偏好。
		*/
		function readExpertPrefs(storage) {
			if (storage === void 0) return EMPTY;
			try {
				const raw = storage.getItem(EXPERT_PREFS_KEY);
				if (raw === null) return EMPTY;
				const parsed = JSON.parse(raw);
				return {
					pinned: strings(parsed.pinned),
					recent: strings(parsed.recent)
				};
			} catch {
				return EMPTY;
			}
		}
		/**
		* 写偏好。
		* @param storage - localStorage 或假件。
		* @param prefs - 偏好。
		*/
		function writeExpertPrefs(storage, prefs) {
			try {
				storage?.setItem(EXPERT_PREFS_KEY, JSON.stringify(prefs));
			} catch {}
		}
		/**
		* 切换置顶。
		* @param prefs - 当前偏好。
		* @param id - 专家 id（目录 `expert:<slug>`）。
		* @returns 新偏好。
		*/
		function togglePin(prefs, id) {
			return prefs.pinned.includes(id) ? {
				...prefs,
				pinned: prefs.pinned.filter((item) => item !== id)
			} : {
				...prefs,
				pinned: [id, ...prefs.pinned]
			};
		}
		/**
		* 记一次最近使用（去重、置顶到最前、截断）。
		* @param prefs - 当前偏好。
		* @param id - 专家 id。
		* @returns 新偏好。
		*/
		function markRecent(prefs, id) {
			return {
				...prefs,
				recent: [id, ...prefs.recent.filter((item) => item !== id)].slice(0, 8)
			};
		}
		/**
		* 按「置顶 → 最近 → 原顺序」排序。
		* @param entries - 条目（按 id 匹配偏好）。
		* @param prefs - 偏好。
		* @returns 新数组。
		*/
		function orderExperts(entries, prefs) {
			const byId = new Map(entries.map((entry) => [entry.id, entry]));
			const seen = /* @__PURE__ */ new Set();
			const out = [];
			for (const id of [...prefs.pinned, ...prefs.recent]) {
				const entry = byId.get(id);
				if (entry === void 0 || seen.has(id)) continue;
				seen.add(id);
				out.push(entry);
			}
			for (const entry of entries) if (!seen.has(entry.id)) out.push(entry);
			return out;
		}
		// src/client/expert-use.ts
		/**
		* 选最近活跃的工作区。
		* @param workspaces - 工作区列表。
		* @param sessions - 会话摘要（按 id）。
		* @returns 工作区 id；一个都没有时 `undefined`。
		*/
		function recentWorkspaceId(workspaces, sessions) {
			let selected;
			let selectedTime = Number.NEGATIVE_INFINITY;
			for (const workspace of workspaces) {
				let latest = Number.NEGATIVE_INFINITY;
				for (const sessionId of workspace.sessionIds) {
					const session = sessions[sessionId];
					if (session !== void 0) latest = Math.max(latest, session.updatedAt);
				}
				if (latest === Number.NEGATIVE_INFINITY) latest = Date.parse(workspace.createdAt);
				if (selected === void 0 || latest > selectedTime) {
					selected = workspace.workspaceId;
					selectedTime = latest;
				}
			}
			return selected;
		}
		/**
		* 把 `agentPresets.list()` 的 roster 折成 `id → broken 原因 | null`。
		* @param presets - roster。
		* @returns 健康映射（`null` = 健康）。
		*/
		function presetHealthOf(presets) {
			return Object.fromEntries(presets.map((preset) => [preset.id, preset.broken ?? null]));
		}
		/**
		* 查一个专家 preset 的状态。
		* @param health - `presetHealthOf` 的结果；未加载时传 `undefined`。
		* @param id - preset id（目录条目的 `source.ref`）。
		* @returns 状态；roster 里没有 ⇒ `missing`（平台专家未注册时会这样）。
		*/
		function presetStateOf(health, id) {
			if (health === void 0 || id === void 0 || id === "") return { kind: "missing" };
			if (!Object.hasOwn(health, id)) return { kind: "missing" };
			const broken = health[id];
			return broken === null || broken === void 0 ? { kind: "ok" } : {
				kind: "broken",
				reason: broken
			};
		}
		/**
		* 可用的排前面（稳定分区）：`missing`（平台未上线）与 `broken` 放到末尾，
		* 组内保持传入顺序（置顶/最近已在 `orderExperts` 里排过）。
		* @param entries - 已排序的目录条目。
		* @param refOf - 取 preset id。
		* @param health - `presetHealthOf` 的结果。
		* @returns 新数组（不改入参）。
		*/
		function availableFirst(entries, refOf, health) {
			const usable = [];
			const rest = [];
			for (const entry of entries) (presetStateOf(health, refOf(entry)).kind === "ok" ? usable : rest).push(entry);
			return [...usable, ...rest];
		}
		// src/client/ConnectorConfigDialog.tsx
		/**
		* **连接器配置对话框**（T6）：一个组件覆盖两种场景——
		*
		* ① **配置平台层连接器**（如飞书）：`GET ?slug=connector:feishu` 拿表单与现值 ⇒ `POST op:configure`
		* ② **新建用户自建 MCP**：`GET ?new=1[&transport=…]` 拿表单 ⇒ `POST op:create`
		* ③ **编辑用户自建 MCP**：`GET ?slug=<slug>`（configOf 走本地 config.json）⇒ `POST op:update`
		*
		* 形态照 `dialogs.tsx` 那三个对话框（`ui-primitives` 的 `Modal`）：关了就卸载、标签式字段、
		* 前端先做必填校验、宿主的 400 显示在对话框里不落页面通知。
		*
		* **表单由服务端给**（字段数组），本组件只按 `type` 渲染——所以加一种字段类型不用改这里，
		* 加一个连接器也不用改这里（服务端 `PLUGIN_FORMS` / `mcpConfigForm` 的事）。
		* 传输类型变化时**重新拉表单**（字段集会变），这是「按传输显隐」的落地方式。
		*/
		/** 标签式字段（label 在上、错误在下）。 */
		function Field({ label, error, hint, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				className: ConsolePage_module_css_default.field,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ConsolePage_module_css_default.fieldLabel,
						children: label
					}),
					children,
					hint !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ConsolePage_module_css_default.hint,
						children: hint
					}) : null,
					error !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ConsolePage_module_css_default.fieldError,
						children: error
					}) : null
				]
			});
		}
		/** 键值对编辑器（`env` / `headers`）：一行一个键值，secret 值打码显示。 */
		function KeyValueEditor({ value, secret, onChange }) {
			const pairs = typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
			const entries = Object.entries(pairs);
			const [draftKey, setDraftKey] = (0, react.useState)("");
			const [draftValue, setDraftValue] = (0, react.useState)("");
			const commit = (key, val) => {
				const next = { ...pairs };
				if (key === "") return;
				next[key] = val;
				onChange(next);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ConsolePage_module_css_default.kv,
				children: [entries.map(([k, v]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.kvRow,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
							value: k,
							readOnly: true
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
							value: secret ? "••••••••" : v,
							placeholder: secret ? "已保存" : "值",
							onChange: (e) => commit(k, e.target.value)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => {
								const next = { ...pairs };
								delete next[k];
								onChange(next);
							},
							children: "删"
						})
					]
				}, k)), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.kvRow,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
							placeholder: "键",
							value: draftKey,
							onChange: (e) => setDraftKey(e.target.value)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
							placeholder: "值",
							value: draftValue,
							onChange: (e) => setDraftValue(e.target.value)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => {
								commit(draftKey.trim(), draftValue);
								setDraftKey("");
								setDraftValue("");
							},
							children: "加"
						})
					]
				})]
			});
		}
		/** 按字段类型渲染一个输入控件。 */
		function FieldControl({ field, value, onChange }) {
			if (field.type === "boolean") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Checkbox, {
				checked: value === true,
				label: field.placeholder ?? "开启",
				onChange: (next) => onChange(next)
			});
			if (field.type === "select") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
				className: ConsolePage_module_css_default.select,
				value: typeof value === "string" ? value : "",
				onChange: (e) => onChange(e.target.value),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
					value: "",
					children: "请选择"
				}), (field.options ?? []).map((o) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
					value: o.value,
					children: o.label
				}, o.value))]
			});
			if (field.type === "list") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Textarea, {
				rows: 3,
				placeholder: "每行一个",
				value: (Array.isArray(value) ? value : []).join("\n"),
				onChange: (e) => onChange(e.target.value.split("\n").map((line) => line.trim()).filter((line) => line !== ""))
			});
			if (field.type === "keyvalue") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyValueEditor, {
				value,
				secret: field.secretValues === true,
				onChange: (next) => onChange(next)
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
				type: field.type === "secret" ? "password" : "text",
				placeholder: field.placeholder,
				value: typeof value === "string" ? value : "",
				onChange: (e) => onChange(e.target.value)
			});
		}
		/** 连接器配置 / 新建对话框。 */
		function ConnectorConfigDialog({ open, busy, mode, slug, onClose, onDone }) {
			const [fields, setFields] = (0, react.useState)([]);
			const [values, setValues] = (0, react.useState)({});
			const [errors, setErrors] = (0, react.useState)({});
			const [server, setServer] = (0, react.useState)(null);
			const [restart, setRestart] = (0, react.useState)(false);
			const [loading, setLoading] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				if (!open) return;
				let alive = true;
				setLoading(true);
				setServer(null);
				setErrors({});
				const transport = typeof values.transport === "string" ? values.transport : void 0;
				const url = mode === "create" ? `/api/office/connector?new=1${transport === void 0 ? "" : `&transport=${encodeURIComponent(transport)}`}` : `/api/office/connector?slug=${encodeURIComponent(slug ?? "")}`;
				(async () => {
					try {
						const body = await (await fetch(url, { credentials: "same-origin" })).json();
						if (!alive) return;
						setFields(body.form ?? []);
						setValues((prev) => ({
							...body.values ?? {},
							...mode === "create" ? { transport: prev.transport } : {}
						}));
					} catch (e) {
						if (alive) setServer(`读取表单失败：${String(e?.message ?? e)}`);
					} finally {
						if (alive) setLoading(false);
					}
				})();
				return () => {
					alive = false;
				};
			}, [
				open,
				mode,
				slug,
				typeof values.transport === "string" ? values.transport : ""
			]);
			const submit = () => {
				setServer(null);
				const found = {};
				for (const f of fields) {
					if (f.required !== true || f.type === "boolean" || f.type === "select") continue;
					const v = values[f.key];
					if (v === void 0 || v === null || typeof v === "string" && v.trim() === "" || Array.isArray(v) && v.length === 0 || typeof v === "object" && v !== null && Object.keys(v).length === 0) found[f.key] = `请填写${f.label}`;
				}
				setErrors(found);
				if (Object.keys(found).length > 0) return;
				(async () => {
					try {
						const res = await fetch("/api/office/connector", {
							method: "POST",
							credentials: "same-origin",
							headers: { "content-type": "application/json" },
							body: JSON.stringify(mode === "create" ? {
								op: "create",
								...values
							} : mode === "edit" ? {
								op: "update",
								slug,
								...values
							} : {
								op: "configure",
								id: slug,
								...values
							})
						});
						const body = await res.json();
						if (body.ok === true) {
							setRestart(body.restartRequired === true);
							onDone(mode === "create" ? body.dryRun === true ? "连接器已创建（未安装：装卸未启用）" : "连接器已创建" : mode === "edit" ? body.dryRun === true ? "已保存（未安装，安装后生效）" : "已保存并重新加载" : "配置已保存");
							return;
						}
						if (Array.isArray(body.missing)) {
							const next = {};
							for (const label of body.missing) {
								const f = fields.find((item) => item.label === label);
								if (f !== void 0) next[f.key] = `请填写${label}`;
							}
							setErrors(next);
						}
						setServer(body.error ?? `失败：HTTP ${res.status}`);
					} catch (e) {
						setServer(`提交失败：${String(e?.message ?? e)}`);
					}
				})();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open,
				onClose,
				title: mode === "create" ? "新建连接器（自定义 MCP）" : mode === "edit" ? `编辑连接器 · ${slug ?? ""}` : `配置连接器 · ${slug ?? ""}`,
				closeLabel: "关闭",
				className: ConsolePage_module_css_default.dialog,
				contentClassName: ConsolePage_module_css_default.dialogScroll,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					onClick: onClose,
					children: "取消"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					disabled: busy || loading,
					onClick: submit,
					children: busy ? "保存中…" : "保存"
				})] }),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.form,
					children: [
						loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.hint,
							children: "读取表单…"
						}) : null,
						fields.map((f) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: f.required === true ? `${f.label} *` : f.label,
							error: errors[f.key],
							hint: f.hint,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FieldControl, {
								field: f,
								value: values[f.key],
								onChange: (next) => {
									if (f.key === "transport") {
										setValues({ transport: next });
										return;
									}
									setValues((prev) => ({
										...prev,
										[f.key]: next
									}));
								}
							})
						}, f.key)),
						restart ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "warning",
							children: "已保存，重启应用后生效"
						}) : null,
						server !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "danger",
							children: server
						}) : null
					]
				})
			});
		}
		// src/client/connector-health-view.ts
		/**
		* 连接器健康快照的**展示逻辑**（纯函数）：相对时间。
		*
		* 时间戳来自宿主 `connector-health.json`（ISO 8601）；这里只负责「多久以前」，
		* 不做订阅、不读 IO，便于单测。
		*/
		/** 相对时间阈值（毫秒）。 */
		const MINUTE = 6e4;
		const HOUR = 60 * MINUTE;
		const DAY = 24 * HOUR;
		/**
		* 把 ISO 时间格式化成「刚刚 / N 分钟前 / N 小时前 / N 天前 / YYYY-MM-DD」。
		* @param at - ISO 8601 时间；非法/空 ⇒ `''`。
		* @param now - 当前时间（毫秒；缺省 `Date.now()`，测试可注入）。
		* @returns 人话时间。
		*/
		function formatAgo(at, now = Date.now()) {
			const time = Date.parse(at);
			if (!Number.isFinite(time)) return "";
			const diff = Math.max(0, now - time);
			if (diff < MINUTE) return "刚刚";
			if (diff < HOUR) return `${Math.floor(diff / MINUTE)} 分钟前`;
			if (diff < DAY) return `${Math.floor(diff / HOUR)} 小时前`;
			if (diff < 7 * DAY) return `${Math.floor(diff / DAY)} 天前`;
			return new Date(time).toISOString().slice(0, 10);
		}
		// src/client/TeamSection.tsx
		/**
		* 控制台「专家团」面板（H1 列表/使用/删除/导出，H2 编辑/导入）。
		*
		* 一个团 = 团长 preset（id ＝ 团队 id）+ 若干角色（只影响派发提示词）。
		* 内核的 `subagent` 不支持给子代理选 preset ⇒ 角色差异落在提示词上，见 `office-experts/team.ts` 头注。
		*
		* 本组件只管**展示与表单**：读写都走 `submit`（`/api/office/console/action`），
		* 通过 `onCreated` 让外层重新拉状态。
		*/
		const STRATEGY_LABEL = {
			parallel: "并行派发",
			sequential: "顺序派发"
		};
		const EMPTY_ROLES = [{
			name: "",
			persona: ""
		}];
		/** 团长 preset 的健康标记（与专家卡同口径）。 */
		function healthTag(team, health) {
			const state = health?.[team.id];
			if (state === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
				tone: "quiet",
				children: "未注册"
			});
			if (state === null) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
				tone: "danger",
				children: "不可用"
			});
		}
		/** 从 4xx/5xx 响应里取服务端原话（没有就退回状态码）。 */
		function failureText(status, payload) {
			const message = payload?.message;
			return typeof message === "string" && message !== "" ? message : `HTTP ${status}`;
		}
		function TeamSection({ teams, canCreate, canExport, canUse, expertOptions, presetHealth, submit, onCreated, onUse, notify }) {
			const [form, setForm] = (0, react.useState)(null);
			const [removing, setRemoving] = (0, react.useState)(null);
			const [importing, setImporting] = (0, react.useState)(false);
			const [detail, setDetail] = (0, react.useState)(null);
			const [busy, setBusy] = (0, react.useState)(false);
			const [menuFor, setMenuFor] = (0, react.useState)(null);
			const [name, setName] = (0, react.useState)("");
			const [id, setId] = (0, react.useState)("");
			const [description, setDescription] = (0, react.useState)("");
			const [lead, setLead] = (0, react.useState)("");
			const [strategy, setStrategy] = (0, react.useState)("parallel");
			const [roles, setRoles] = (0, react.useState)(EMPTY_ROLES);
			const [error, setError] = (0, react.useState)(null);
			const reset = () => {
				setForm(null);
				setName("");
				setId("");
				setDescription("");
				setLead("");
				setStrategy("parallel");
				setRoles(EMPTY_ROLES);
				setError(null);
			};
			const startCreate = () => {
				reset();
				setForm({ mode: "create" });
			};
			const startEdit = (team) => {
				setName(team.name);
				setId(team.id);
				setDescription(team.description);
				setLead(team.lead ?? "");
				setStrategy(team.strategy);
				setRoles(team.roles.length === 0 ? EMPTY_ROLES : team.roles.map((role) => ({
					name: role.name,
					persona: role.persona ?? ""
				})));
				setError(null);
				setForm({
					mode: "edit",
					teamId: team.id
				});
			};
			const editing = form?.mode === "edit";
			const onSubmit = async () => {
				const cleanRoles = roles.filter((role) => role.name.trim() !== "");
				if (name.trim() === "" || id.trim() === "") {
					setError("名称与标识都必填");
					return;
				}
				if (cleanRoles.length === 0) {
					setError("至少填一个角色");
					return;
				}
				setBusy(true);
				setError(null);
				const action = editing ? "team.update" : "team.create";
				try {
					const { status, payload } = await submit({
						action,
						payload: {
							id: editing ? form?.teamId ?? id.trim() : id.trim(),
							name: name.trim(),
							description: description.trim(),
							...lead === "" ? {} : { lead },
							strategy,
							roles: cleanRoles.map((role) => ({
								name: role.name.trim(),
								...role.persona.trim() === "" ? {} : { persona: role.persona.trim() }
							}))
						}
					});
					if (status === 200) {
						await onCreated();
						reset();
						notify(true, editing ? `专家团「${name.trim()}」已更新` : `专家团「${name.trim()}」已创建`);
						return;
					}
					setError(status === 202 ? "需要审批（服务端未批准）" : `${editing ? "更新" : "创建"}失败：${failureText(status, payload)}`);
				} finally {
					setBusy(false);
				}
			};
			const onRemove = async () => {
				if (removing === null) return;
				setBusy(true);
				try {
					const { status, payload } = await submit({
						action: "team.remove",
						payload: { id: removing.id }
					});
					if (status === 200) {
						await onCreated();
						notify(true, `专家团「${removing.name}」已删除`);
						setRemoving(null);
					} else notify(false, `删除失败：${failureText(status, payload)}`);
				} finally {
					setBusy(false);
				}
			};
			const onExport = async (team) => {
				const { status, payload } = await submit({
					action: "team.export",
					payload: { id: team.id }
				});
				if (status !== 200) {
					notify(false, `导出失败：${failureText(status, payload)}`);
					return;
				}
				const bundle = payload?.value?.bundle;
				const fileName = `team-${team.id}.json`;
				const url = URL.createObjectURL(new Blob([`${JSON.stringify(bundle, void 0, 2)}\n`], { type: "application/json" }));
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = fileName;
				anchor.click();
				URL.revokeObjectURL(url);
				notify(true, `已导出 ${fileName}`);
			};
			const onImport = async (bundle) => {
				setBusy(true);
				try {
					const { status, payload } = await submit({
						action: "team.import",
						payload: { bundle }
					});
					if (status === 200) {
						await onCreated();
						setImporting(false);
						notify(true, "专家团已导入");
						return {
							ok: true,
							message: "已导入"
						};
					}
					return {
						ok: false,
						message: status === 202 ? "需要审批（服务端未批准）" : `导入失败：${failureText(status, payload)}`
					};
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.toolbar,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ConsolePage_module_css_default.muted,
						children: "一个团 = 团长 preset + 若干角色（角色只影响派发提示词，共用团长的工具与技能）；点「使用」新建会话，输入框上方会显示团名。"
					}), canCreate ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.toolbarActions,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "primary",
							size: "sm",
							onClick: startCreate,
							children: "＋ 新建专家团"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							onClick: () => setImporting(true),
							children: "导入专家团"
						})]
					}) : null]
				}),
				teams.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: ConsolePage_module_css_default.empty,
					children: "暂无专家团"
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: ConsolePage_module_css_default.grid,
					children: teams.map((team) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.settingsCard,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.cardHead,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ConsolePage_module_css_default.bubble,
										children: team.name.slice(0, 1)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: ConsolePage_module_css_default.name,
										children: team.name
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: ConsolePage_module_css_default.ref,
										children: team.id
									})] }),
									healthTag(team, presetHealth)
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: ConsolePage_module_css_default.desc,
								children: team.description || "（无描述）"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.muted,
								children: [
									team.roles.length,
									" 个角色 · ",
									STRATEGY_LABEL[team.strategy],
									team.lead === void 0 ? "" : ` · 团长：${team.lead}`
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.actions,
								children: [
									canUse ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "primary",
										size: "sm",
										title: "用此专家团新建会话；输入框上方会显示团名",
										onClick: () => onUse(team.id),
										children: "使用"
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										onClick: () => setDetail(team),
										children: "详情"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										disabled: busy,
										onClick: () => startEdit(team),
										children: "编辑"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										disabled: busy,
										onClick: () => setRemoving(team),
										children: "删除"
									}),
									canExport ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
										open: menuFor === team.id,
										onClose: () => setMenuFor(null),
										align: "end",
										items: [{
											id: "export",
											label: "导出"
										}],
										onSelect: () => {
											setMenuFor(null);
											onExport(team);
										},
										anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											variant: "ghost",
											size: "sm",
											"aria-label": "更多操作",
											onClick: () => setMenuFor(team.id),
											children: "⋯"
										})
									}) : null
								]
							})
						]
					}, team.id))
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
					open: form !== null,
					title: editing ? `编辑专家团「${name}」` : "新建专家团",
					onClose: reset,
					className: ConsolePage_module_css_default.dialog,
					contentClassName: ConsolePage_module_css_default.dialogScroll,
					footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						onClick: reset,
						children: "取消"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "primary",
						size: "sm",
						disabled: busy,
						onClick: () => {
							onSubmit();
						},
						children: editing ? "保存" : "创建"
					})] }),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.form,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: ConsolePage_module_css_default.field,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ConsolePage_module_css_default.fieldLabel,
									children: "名称"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
									value: name,
									onChange: (e) => setName(e.target.value),
									placeholder: "如 周报运营团"
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: ConsolePage_module_css_default.field,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ConsolePage_module_css_default.fieldLabel,
									children: "标识（小写字母/数字，用作 preset id）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
									value: id,
									onChange: (e) => setId(e.target.value),
									placeholder: "如 weekly-ops",
									disabled: editing
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: ConsolePage_module_css_default.field,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ConsolePage_module_css_default.fieldLabel,
									children: "描述"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
									value: description,
									onChange: (e) => setDescription(e.target.value),
									placeholder: "一句话说明这个团做什么"
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: ConsolePage_module_css_default.field,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ConsolePage_module_css_default.fieldLabel,
									children: "团长（缺省＝办公基座 + 团队说明）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									className: ConsolePage_module_css_default.select,
									value: lead,
									onChange: (e) => setLead(e.target.value),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "",
										children: "（基座）"
									}), expertOptions.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: option.id,
										children: option.name
									}, option.id))]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: ConsolePage_module_css_default.field,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ConsolePage_module_css_default.fieldLabel,
									children: "派发策略"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									className: ConsolePage_module_css_default.select,
									value: strategy,
									onChange: (e) => setStrategy(e.target.value === "sequential" ? "sequential" : "parallel"),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "parallel",
										children: "并行（更快；同时开多个子会话）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "sequential",
										children: "顺序（较慢；前一个结论喂给下一个）"
									})]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.field,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ConsolePage_module_css_default.fieldLabel,
										children: "角色（最多 8 个）"
									}),
									roles.map((role, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: ConsolePage_module_css_default.fileRow,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
												value: role.name,
												onChange: (e) => setRoles((current) => current.map((item, i) => i === index ? {
													...item,
													name: e.target.value
												} : item)),
												placeholder: "角色名，如 数据分析"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
												value: role.persona,
												onChange: (e) => setRoles((current) => current.map((item, i) => i === index ? {
													...item,
													persona: e.target.value
												} : item)),
												placeholder: "职责与输出要求"
											}),
											roles.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "ghost",
												size: "sm",
												onClick: () => setRoles((current) => current.filter((_, i) => i !== index)),
												children: "移除"
											}) : null
										]
									}, index)),
									roles.length < 8 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										onClick: () => setRoles((current) => [...current, {
											name: "",
											persona: ""
										}]),
										children: "＋ 添加角色"
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: ConsolePage_module_css_default.hint,
										children: "成本：每个角色会开一次子会话（独立计费）。实测一次团队回合约 30–60K tok，按角色数增长；角色越多越慢。"
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ConsolePage_module_css_default.hint,
								children: "编辑只影响新会话：已开始的会话沿用创建时绑定的团长说明（内核 preset 不可中途切换）。"
							}),
							error === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ConsolePage_module_css_default.fieldError,
								children: error
							})
						]
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
					open: removing !== null,
					title: "删除专家团",
					onClose: () => setRemoving(null),
					className: ConsolePage_module_css_default.dialog,
					contentClassName: ConsolePage_module_css_default.dialogScroll,
					footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						onClick: () => setRemoving(null),
						children: "取消"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "primary",
						size: "sm",
						disabled: busy,
						onClick: () => {
							onRemove();
						},
						children: "确认删除"
					})] }),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", { children: [
						"确定删除专家团「",
						removing?.name,
						"」吗？删除后团长 preset 会一并注销，已开始的会话不受影响。"
					] })
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ImportDialog, {
					kind: "team",
					open: importing,
					busy,
					onClose: () => setImporting(false),
					onImport
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
					open: detail !== null,
					title: detail === null ? "" : `专家团「${detail.name}」`,
					onClose: () => setDetail(null),
					className: ConsolePage_module_css_default.dialog,
					contentClassName: ConsolePage_module_css_default.dialogScroll,
					footer: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						onClick: () => setDetail(null),
						children: "关闭"
					}),
					children: detail === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ConsolePage_module_css_default.kv,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.kvRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "标识" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: detail.id })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.kvRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "描述" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: detail.description || "（无描述）" })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.kvRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "团长" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: detail.lead === void 0 ? "办公基座 + 团队说明" : detail.lead })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.kvRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "策略" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: STRATEGY_LABEL[detail.strategy] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ConsolePage_module_css_default.kvRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "成本" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									"约 ",
									detail.roles.length,
									" 次子会话（实测一次回合约 30–60K tok）"
								] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: ConsolePage_module_css_default.skillList,
								children: detail.roles.map((role) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: ConsolePage_module_css_default.example,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ConsolePage_module_css_default.exampleText,
										children: role.name
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: ConsolePage_module_css_default.muted,
										children: [role.persona ?? "（按团队目标自行发挥）", role.model === void 0 ? "" : ` · ${role.model}`]
									})]
								}, role.name))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ConsolePage_module_css_default.hint,
								children: "子代理共用团长的工具与技能；角色差异只体现在派发提示词里。点「使用」新建会话后，输入框上方会显示团名。"
							})
						]
					})
				})
			] });
		}
		// src/client/ConsolePage.tsx
		/** 四个 tab。 */
		const TABS = [
			{
				kind: "skill",
				label: "技能",
				hint: "SKILL.md 能力包"
			},
			{
				kind: "expert",
				label: "专家",
				hint: "角色化 Agent 预设"
			},
			{
				kind: "team",
				label: "专家团",
				hint: "团长 + 角色的协作单元"
			},
			{
				kind: "connector",
				label: "连接器",
				hint: "飞书 / MCP 等外部接入"
			}
		];
		/** 主 tab（line 型，顶级导航）。 */
		const TAB_ITEMS = [
			{
				value: "skill",
				label: "技能",
				id: "office-console-tab-skill",
				panelId: "office-console-panel-skill"
			},
			{
				value: "expert",
				label: "专家",
				id: "office-console-tab-expert",
				panelId: "office-console-panel-expert"
			},
			{
				value: "team",
				label: "专家团",
				id: "office-console-tab-team",
				panelId: "office-console-panel-team"
			},
			{
				value: "connector",
				label: "连接器",
				id: "office-console-tab-connector",
				panelId: "office-console-panel-connector"
			}
		];
		/** 每类标签色调（走 `Tag` 的 tone，不写颜色字面量）。 */
		const KIND_TONE = {
			skill: "info",
			expert: "warning",
			team: "neutral",
			connector: "success"
		};
		/** 市场 / 已安装 双态（ui-primitives `SegmentedControl`）。 */
		const VIEW_OPTIONS = [{
			value: "market",
			label: "市场"
		}, {
			value: "installed",
			label: "已安装"
		}];
		async function getJson(url) {
			const res = await fetch(url, { credentials: "same-origin" });
			if (!res.ok) throw new Error("HTTP " + res.status);
			return await res.json();
		}
		async function postAction(body) {
			const res = await fetch("/api/office/console/action", {
				method: "POST",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body)
			});
			let payload = null;
			try {
				payload = await res.json();
			} catch {}
			return {
				status: res.status,
				payload
			};
		}
		/** 目录条目卡片（T6：平台层连接器多一个「配置」入口；主按钮按 `source.kind` 分流）。 */
		function EntryCard({ entry, enabled, canAct, canExport, canConfigure, canEdit, canEditSkill, canEditConnector, canTest, pinned, recent, presetStatus, testResult, health, disabledSkill, onToggle, onConnector, onSkillRemove, onExpertRemove, onEdit, onTest, onUse, onPin, onDetail, onExport, onConfigure, onToggleSkill }) {
			const installed = enabled;
			const action = actionOf(entry);
			const connectorRef = entry.source?.ref ?? entry.id.replace(/^connector:/u, "");
			const tab = TABS.find((t) => t.kind === entry.kind);
			const tone = KIND_TONE[entry.kind] ?? "neutral";
			const [menuOpen, setMenuOpen] = (0, react.useState)(false);
			/** 次要操作收进「⋯」菜单，卡片上只留主操作（使用/管理/安装/删除）+ 详情。 */
			const more = [];
			if (entry.kind === "expert") more.push({
				id: "pin",
				label: pinned ? "取消置顶" : "置顶"
			});
			if (entry.kind === "expert" && entry.origin === "local" && canEdit) more.push({
				id: "edit",
				label: "编辑"
			});
			if (entry.kind === "skill" && entry.origin === "local" && canEditSkill) more.push({
				id: "edit",
				label: "编辑"
			});
			if (entry.kind === "skill" && entry.origin === "local" && entry.source?.kind === "skill-provider" && canEditSkill) more.push({
				id: "toggle-skill",
				label: disabledSkill ? "启用" : "停用"
			});
			if (entry.kind === "connector" && entry.origin === "local" && canEditConnector) more.push({
				id: "edit",
				label: "编辑"
			});
			if (entry.kind === "connector" && canConfigure) more.push({
				id: "configure",
				label: "配置"
			});
			if (canTest) more.push({
				id: "test",
				label: "测试连接"
			});
			if (canExport) more.push({
				id: "export",
				label: "导出"
			});
			const label = action.kind === "install-connector" ? installed ? "卸载" : "+ 安装" : action.kind === "remove-skill" || action.kind === "remove-expert" ? "删除" : entry.kind === "connector" ? installed ? "停用" : "启用" : installed ? "管理" : "+ 安装";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.cardHead,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: ConsolePage_module_css_default.bubble,
							children: entry.icon ?? (tab ? tab.label[0] : "·")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.name,
							children: entry.name
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: entry.origin === "local" ? "neutral" : "quiet",
							children: entry.origin === "local" ? "本地" : "平台"
						}),
						entry.category ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone,
							children: entry.category
						}) : null,
						pinned ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "warning",
							children: "置顶"
						}) : null,
						recent ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "info",
							children: "最近"
						}) : null,
						entry.kind === "expert" && presetStatus.kind === "broken" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "danger",
							children: "不可用"
						}) : null,
						entry.kind === "expert" && presetStatus.kind === "missing" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "quiet",
							children: "未注册"
						}) : null,
						entry.kind === "skill" && disabledSkill ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "quiet",
							children: "已停用"
						}) : null
					]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: ConsolePage_module_css_default.desc,
					children: entry.description || "（无描述）"
				}),
				entry.kind === "connector" && testResult !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: `${ConsolePage_module_css_default.healthRow} ${testResult.ok ? ConsolePage_module_css_default.healthRowOk : ConsolePage_module_css_default.healthRowErr}${canTest ? ` ${ConsolePage_module_css_default.healthRowClickable}` : ""}`,
					role: canTest ? "button" : void 0,
					tabIndex: canTest ? 0 : void 0,
					title: canTest ? "点击重新测试连接" : void 0,
					onClick: canTest ? () => onTest(connectorRef) : void 0,
					onKeyDown: canTest ? (event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							onTest(connectorRef);
						}
					} : void 0,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						"aria-hidden": true,
						children: testResult.ok ? "✓" : "✗"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: testResult.ok ? `${testResult.tools?.length ?? 0} 个工具（${testResult.ms}ms）` : testResult.error ?? "未知原因" })]
				}) : null,
				entry.kind === "connector" && testResult === void 0 && health !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: `${ConsolePage_module_css_default.healthRow} ${health.ok ? ConsolePage_module_css_default.healthRowOk : ConsolePage_module_css_default.healthRowErr}${canTest ? ` ${ConsolePage_module_css_default.healthRowClickable}` : ""}`,
					role: canTest ? "button" : void 0,
					tabIndex: canTest ? 0 : void 0,
					title: `${health.ok ? (health.tools ?? []).join("\n") : health.error ?? ""}${canTest ? "\n点击重新测试连接" : ""}`,
					onClick: canTest ? () => onTest(connectorRef) : void 0,
					onKeyDown: canTest ? (event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							onTest(connectorRef);
						}
					} : void 0,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							children: health.ok ? "✓" : "✗"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: health.ok ? `${health.tools?.length ?? 0} 个工具` : "测试失败" }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: ConsolePage_module_css_default.healthTime,
							children: ["· ", formatAgo(health.at)]
						})
					]
				}) : null,
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: ConsolePage_module_css_default.foot,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["v", entry.version || "—"] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "·" }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.ref,
							children: entry.source ? entry.source.ref || entry.source.kind : "内置"
						}),
						installed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "success",
							children: "已安装"
						}) : null,
						entry.kind === "expert" || entry.kind === "skill" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => onDetail(entry),
							children: "详情"
						}) : null,
						entry.kind === "expert" && onUse !== void 0 && presetStatus.kind === "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							size: "sm",
							variant: "primary",
							title: "用此专家新建会话；新会话输入框上方会显示专家名",
							onClick: () => onUse(entry.source?.ref ?? entry.id.replace(/^expert:/u, ""), entry.id),
							children: "使用"
						}) : null,
						canAct ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							size: "sm",
							variant: installed ? "outline" : "primary",
							onClick: () => {
								if (action.kind === "install-connector") onConnector(entry.id, action.ref, !installed);
								else if (action.kind === "remove-skill") onSkillRemove(action.slug, entry.name);
								else if (action.kind === "remove-expert") onExpertRemove(action.id);
								else onToggle(entry.id, !enabled);
							},
							children: label
						}) : null,
						more.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
							open: menuOpen,
							onClose: () => setMenuOpen(false),
							items: more,
							align: "end",
							portal: true,
							onSelect: (id) => {
								setMenuOpen(false);
								if (id === "pin") onPin(entry.id);
								else if (id === "edit") onEdit(entry);
								else if (id === "toggle-skill") onToggleSkill(entry.id.replace(/^skill:/u, ""), disabledSkill);
								else if (id === "configure") onConfigure(entry.id);
								else if (id === "test") onTest(entry.source?.ref ?? entry.id.replace(/^connector:/u, ""));
								else if (id === "export") onExport(entry);
							},
							anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								"aria-label": `更多操作：${entry.name}`,
								onClick: () => setMenuOpen((value) => !value),
								children: "⋯"
							})
						})
					]
				})
			] });
		}
		/** office-console 主面板（三个 tab；顶级 line tabs + 子级 segment + 筛选 pill；新建/导入走对话框）。 */
		function ConsolePage({ onUseExpert, loadPresetHealth }) {
			const [state, setState] = (0, react.useState)({ status: "loading" });
			const [toast, setToast] = (0, react.useState)(null);
			const [toolList, setToolList] = (0, react.useState)(null);
			const toastSeq = (0, react.useRef)(0);
			/** Toast 锚定到控制台内容列（含侧栏时不会偏到窗口中心）。 */
			const pageRef = (0, react.useRef)(null);
			/** 统一提示：全部走 Toast（可关闭、自动消失）；`null` 立即收起。 */
			const setNotice = (0, react.useCallback)((next) => {
				if (next === null) {
					setToast(null);
					return;
				}
				toastSeq.current += 1;
				setToast({
					id: toastSeq.current,
					ok: next.ok,
					text: next.text
				});
			}, []);
			const [tab, setTab] = (0, react.useState)("skill");
			const [view, setView] = (0, react.useState)("market");
			const [category, setCategory] = (0, react.useState)(null);
			const [busy, setBusy] = (0, react.useState)(false);
			const [creating, setCreating] = (0, react.useState)(false);
			const [skillEdit, setSkillEdit] = (0, react.useState)(null);
			const [skillRemove, setSkillRemove] = (0, react.useState)(null);
			/** 专家对话框（新建 / 编辑）；编辑时 `draft` 为预填，`key` 保证重新挂载。 */
			const [expertDialog, setExpertDialog] = (0, react.useState)(null);
			const [importing, setImporting] = (0, react.useState)(null);
			/** 连接器配置对话框（T6）：`configure` 配平台层条目，`create` 新建用户自建 MCP。 */
			const [connectorDialog, setConnectorDialog] = (0, react.useState)(null);
			/** 本界面发出的 202 操作：审批 id → 原始动作 + 载荷（批准后自动重试）。 */
			const [pendingOps, setPendingOps] = (0, react.useState)({});
			/** 待审批弹窗开关（本界面发起的新审批自动打开；关掉后可从工具栏再打开）。 */
			const [approvalOpen, setApprovalOpen] = (0, react.useState)(false);
			/** 已自动弹过的审批 id——「稍后」后不再自动重开同一条。 */
			const autoOpened = (0, react.useRef)(/* @__PURE__ */ new Set());
			/** 目录关键字搜索。 */
			const [query, setQuery] = (0, react.useState)("");
			/** 专家置顶 / 最近使用。 */
			const [prefs, setPrefs] = (0, react.useState)({
				pinned: [],
				recent: []
			});
			/** 专家详情弹窗。 */
			const [detailEntry, setDetailEntry] = (0, react.useState)(void 0);
			/** 详情里的完整定义（本地专家按需读 delta；平台/失败时缺省）。 */
			const [detailSpec, setDetailSpec] = (0, react.useState)(void 0);
			/** 技能详情（本地技能按需读 `skill.export`）。 */
			const [skillDetail, setSkillDetail] = (0, react.useState)(null);
			/** 连接器「测试连接」结果（按 slug 保留在卡片上）。 */
			const [testResults, setTestResults] = (0, react.useState)({});
			const load = (0, react.useCallback)(async () => {
				const [catalog, st, presetHealth] = await Promise.all([
					getJson("/office/catalog"),
					getJson("/office/console/state"),
					loadPresetHealth === void 0 ? Promise.resolve(void 0) : loadPresetHealth()
				]);
				const role = String(st.operatorRole ?? "");
				const actions = await getJson("/office/console/actions?role=" + encodeURIComponent(role));
				const capabilities = st.capabilities ?? [];
				const decisions = actions.decisions ?? [];
				setState({
					status: "ready",
					entries: catalog.entries ?? [],
					operatorRole: role,
					enabled: Object.fromEntries(capabilities.map((c) => [c.id, c.enabled])),
					decisions: Object.fromEntries(decisions.map((d) => [d.action, d])),
					approvals: st.approvals ?? [],
					installerEnabled: st.installerEnabled === true,
					presetHealth,
					teams: st.teams ?? [],
					connectorHealth: st.connectorHealth ?? {},
					disabledSkills: st.disabledSkills ?? []
				});
			}, [loadPresetHealth]);
			(0, react.useEffect)(() => {
				let alive = true;
				load().catch((e) => {
					if (alive) setState({
						status: "error",
						error: String(e?.message ?? e)
					});
				});
				return () => {
					alive = false;
				};
			}, [load]);
			(0, react.useEffect)(() => {
				if ((state.approvals ?? []).length === 0) setApprovalOpen(false);
			}, [state.approvals]);
			(0, react.useEffect)(() => {
				setPrefs(readExpertPrefs(typeof localStorage === "undefined" ? void 0 : localStorage));
			}, []);
			(0, react.useEffect)(() => {
				const own = (state.approvals ?? []).filter((a) => pendingOps[a.id] !== void 0 && !autoOpened.current.has(a.id));
				if (own.length === 0) return;
				for (const a of own) autoOpened.current.add(a.id);
				setApprovalOpen(true);
			}, [state.approvals, pendingOps]);
			const onToggle = (0, react.useCallback)(async (id, on) => {
				setNotice(null);
				const { status, payload } = await postAction({
					action: "capability.toggle",
					payload: {
						id,
						on
					}
				});
				if (status === 200) {
					await load();
					setNotice({
						ok: true,
						text: `${id} → ${on ? "安装/启用" : "停用"}`
					});
				} else if (status === 202) setNotice({
					ok: false,
					text: "需要审批（服务端未批准）"
				});
				else setNotice({
					ok: false,
					text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
				});
			}, [load]);
			const onConnector = (0, react.useCallback)(async (id, ref, install) => {
				setNotice(null);
				if (!state.installerEnabled) {
					setNotice({
						ok: false,
						text: "安装功能当前不可用，请联系管理员"
					});
					return;
				}
				const action = install ? "connector.install" : "connector.remove";
				const opPayload = {
					id,
					ref
				};
				const { status, payload } = await postAction({
					action,
					payload: opPayload
				});
				if (status === 200) {
					if (payload?.value?.dryRun === true) {
						setNotice({
							ok: false,
							text: "未执行：安装功能当前不可用，请联系管理员"
						});
						return;
					}
					await load();
					setNotice({
						ok: true,
						text: `${id} → ${install ? "已安装" : "已卸载"}`
					});
				} else if (status === 202) {
					const approvalId = payload?.approvalId;
					if (approvalId !== void 0) setPendingOps((prev) => ({
						...prev,
						[approvalId]: {
							action,
							payload: opPayload
						}
					}));
					await load();
					setNotice({
						ok: false,
						text: approvalId === void 0 ? "需要审批（服务端未批准）" : "需要审批：请在「待审批」里批准，批准后会自动重试"
					});
				} else setNotice({
					ok: false,
					text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
				});
			}, [load, state.installerEnabled]);
			/** 批准一条待审批；若是本界面发起的操作，带 `approvalId` 自动重试。 */
			const onApprove = (0, react.useCallback)(async (id) => {
				setNotice(null);
				setBusy(true);
				try {
					const decision = await postAction({
						action: "approval.decide",
						payload: {
							id,
							decision: "grant"
						}
					});
					if (decision.status !== 200) {
						setNotice({
							ok: false,
							text: `批准失败：HTTP ${decision.status}`
						});
						return;
					}
					const op = pendingOps[id];
					if (op === void 0) {
						await load();
						setNotice({
							ok: true,
							text: "已批准；请重新发起该操作"
						});
						return;
					}
					const retry = await postAction({
						...op,
						approvalId: id
					});
					setPendingOps((prev) => {
						const next = { ...prev };
						delete next[id];
						return next;
					});
					if (retry.status === 200) {
						await load();
						if (retry.payload?.value?.dryRun === true) setNotice({
							ok: false,
							text: "未执行：安装功能当前不可用，请联系管理员"
						});
						else setNotice({
							ok: true,
							text: "已批准并执行完成"
						});
					} else if (retry.status === 202) setNotice({
						ok: false,
						text: "仍需审批（服务端未放行）"
					});
					else setNotice({
						ok: false,
						text: `执行失败：HTTP ${retry.status} ${retry.payload ? JSON.stringify(retry.payload) : ""}`
					});
				} finally {
					setBusy(false);
				}
			}, [load, pendingOps]);
			const onReject = (0, react.useCallback)(async (id) => {
				setNotice(null);
				setBusy(true);
				try {
					const r = await postAction({
						action: "approval.decide",
						payload: {
							id,
							decision: "reject"
						}
					});
					setPendingOps((prev) => {
						const next = { ...prev };
						delete next[id];
						return next;
					});
					if (r.status === 200) {
						await load();
						setNotice({
							ok: true,
							text: "已拒绝"
						});
					} else setNotice({
						ok: false,
						text: `拒绝失败：HTTP ${r.status}`
					});
				} finally {
					setBusy(false);
				}
			}, [load]);
			const onCreateSkill = (0, react.useCallback)(async (draft) => {
				setNotice(null);
				setBusy(true);
				try {
					const { status, payload } = await postAction({
						action: "skill.create",
						payload: draft
					});
					if (status === 200) {
						setCreating(false);
						await load();
						setNotice({
							ok: true,
							text: `技能 ${draft.slug} 已创建`
						});
						return {
							ok: true,
							message: "已创建"
						};
					}
					return {
						ok: false,
						message: status === 202 ? "需要审批（服务端未批准）" : `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
					};
				} finally {
					setBusy(false);
				}
			}, [load]);
			/** 保存技能编辑（`skill.update`）：失败留在对话框里。 */
			const onUpdateSkill = (0, react.useCallback)(async (draft) => {
				setNotice(null);
				setBusy(true);
				try {
					const { status, payload } = await postAction({
						action: "skill.update",
						payload: draft
					});
					if (status === 200) {
						setSkillEdit(null);
						await load();
						setNotice({
							ok: true,
							text: `技能 ${draft.slug} 已更新`
						});
						return {
							ok: true,
							message: "已更新"
						};
					}
					return {
						ok: false,
						message: status === 202 ? "需要审批（服务端未批准）" : `更新失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
					};
				} finally {
					setBusy(false);
				}
			}, [load]);
			/** 打开技能编辑：先用 `skill.export` 读回正文（本地技能才有）。 */
			const openSkillEditor = (0, react.useCallback)(async (entry) => {
				const slug = entry.id.replace(/^skill:/u, "");
				setNotice(null);
				setBusy(true);
				try {
					const { status, payload } = await postAction({
						action: "skill.export",
						payload: { slug }
					});
					if (status !== 200) {
						setNotice({
							ok: false,
							text: `读取技能失败：HTTP ${status}`
						});
						return;
					}
					const bundle = payload?.value?.bundle;
					if (bundle?.body === void 0) {
						setNotice({
							ok: false,
							text: "读取技能失败：返回里没有正文"
						});
						return;
					}
					setSkillEdit({
						key: Date.now(),
						draft: {
							slug,
							name: bundle.name ?? entry.name,
							description: bundle.description ?? "",
							body: bundle.body
						}
					});
				} finally {
					setBusy(false);
				}
			}, []);
			const removeSkill = (0, react.useCallback)(async (slug) => {
				const { status, payload } = await postAction({
					action: "skill.remove",
					payload: { slug }
				});
				if (status === 200) {
					await load();
					setNotice({
						ok: true,
						text: `技能 ${slug} 已删除`
					});
				} else if (status === 202) setNotice({
					ok: false,
					text: "需要审批（服务端未批准）"
				});
				else setNotice({
					ok: false,
					text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
				});
			}, [load]);
			/** 删除技能前先查引用：被专家用着就弹确认，列出引用的专家。 */
			const onSkillRemove = (0, react.useCallback)(async (slug, name) => {
				setNotice(null);
				const { status, payload } = await postAction({
					action: "skill.usage",
					payload: { slug }
				});
				const experts = status === 200 ? payload?.value?.skill?.experts ?? [] : [];
				if (experts.length > 0) {
					setSkillRemove({
						slug,
						name,
						experts
					});
					return;
				}
				await removeSkill(slug);
			}, [removeSkill]);
			const confirmRemoveSkill = (0, react.useCallback)(async () => {
				const target = skillRemove;
				if (target === null) return;
				setSkillRemove(null);
				await removeSkill(target.slug);
			}, [removeSkill, skillRemove]);
			/** 启用/停用技能（写清单 + 刷新注册表；停用期间模型/专家都看不到）。 */
			const onToggleSkill = (0, react.useCallback)(async (name, enabled) => {
				setNotice(null);
				const { status } = await postAction({
					action: "skill.setEnabled",
					payload: {
						name,
						enabled
					}
				});
				if (status === 200) {
					await load();
					setNotice({
						ok: true,
						text: `技能「${name}」已${enabled ? "启用" : "停用"}`
					});
				} else setNotice({
					ok: false,
					text: `操作失败：HTTP ${status}`
				});
			}, [load]);
			/** 删除本地专家 delta（`$DSH_HOME/office/presets/<id>.json`）。后端 `expert.remove` 早就在，此前 UI 没有入口。 */
			const onExpertRemove = (0, react.useCallback)(async (id) => {
				setNotice(null);
				const { status, payload } = await postAction({
					action: "expert.remove",
					payload: { id }
				});
				if (status === 200) {
					await load();
					setNotice({
						ok: true,
						text: `专家 ${id} 已删除`
					});
				} else if (status === 202) setNotice({
					ok: false,
					text: "需要审批（服务端未批准）"
				});
				else setNotice({
					ok: false,
					text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
				});
			}, [load]);
			const onSaveExpert = (0, react.useCallback)(async (draft) => {
				const editing = expertDialog?.mode === "edit";
				setNotice(null);
				setBusy(true);
				try {
					const enable = [draft.planMode ? "plan-mode" : null, draft.subagent ? "tool-subagent" : null].filter((id) => id !== null);
					const skills = draft.skills ?? [];
					const examples = draft.examples ?? [];
					const { status, payload } = await postAction({
						action: editing ? "expert.update" : "expert.create",
						payload: {
							id: draft.id,
							name: draft.name,
							description: draft.description,
							persona: draft.personaPrefix === "" ? {} : { prefix: draft.personaPrefix },
							tools: { enable },
							...skills.length === 0 ? {} : { skills },
							...examples.length === 0 ? {} : { examples }
						}
					});
					if (status === 200) {
						setExpertDialog(null);
						await load();
						setNotice({
							ok: true,
							text: editing ? `专家 ${draft.id} 已保存` : `专家 ${draft.id} 已创建`
						});
						if (!editing && draft.useNow === true && onUseExpert !== void 0) {
							const result = await onUseExpert(draft.id);
							if (!result.ok) setNotice({
								ok: false,
								text: result.text
							});
						}
						return {
							ok: true,
							message: editing ? "已保存" : "已创建"
						};
					}
					return {
						ok: false,
						message: status === 202 ? "需要审批（服务端未批准）" : `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
					};
				} finally {
					setBusy(false);
				}
			}, [
				load,
				onUseExpert,
				expertDialog?.mode
			]);
			/** 打开「编辑专家」：读导出包（含人设/技能/高级能力）后预填对话框。 */
			const onEditExpert = (0, react.useCallback)(async (entry) => {
				const id = entry.source?.ref ?? entry.id.replace(/^expert:/u, "");
				setNotice(null);
				setBusy(true);
				try {
					const { status, payload } = await postAction({
						action: "expert.export",
						payload: { id }
					});
					if (status !== 200) {
						setNotice({
							ok: false,
							text: `读取专家失败：HTTP ${status}`
						});
						return;
					}
					const bundle = payload?.value?.bundle;
					if (bundle === void 0) {
						setNotice({
							ok: false,
							text: "读取专家失败：返回里没有 bundle"
						});
						return;
					}
					setExpertDialog({
						mode: "edit",
						draft: draftFromExpert({
							id,
							name: String(bundle.name ?? entry.name),
							description: typeof bundle.description === "string" ? bundle.description : "",
							persona: bundle.persona ?? {},
							tools: bundle.tools ?? {},
							skills: Array.isArray(bundle.skills) ? bundle.skills.filter((s) => typeof s === "string") : [],
							examples: Array.isArray(bundle.examples) ? bundle.examples.filter((s) => typeof s === "string") : []
						}),
						key: Date.now()
					});
				} finally {
					setBusy(false);
				}
			}, []);
			/** 「⋯ → 编辑」：技能与专家共用同一个菜单项，按 kind 分流。 */
			const onEditEntry = (0, react.useCallback)(async (entry) => {
				if (entry.kind === "skill") {
					await openSkillEditor(entry);
					return;
				}
				if (entry.kind === "connector") {
					setConnectorDialog({
						mode: "edit",
						slug: entry.source?.ref ?? entry.id.replace(/^connector:/u, "")
					});
					return;
				}
				await onEditExpert(entry);
			}, [onEditExpert, openSkillEditor]);
			/** 打开详情：专家读 delta（技能/示例），技能读 `skill.export`（正文）。 */
			const openDetail = (0, react.useCallback)(async (entry) => {
				if (entry.kind === "skill") {
					setSkillDetail({ entry });
					if (entry.origin !== "local") return;
					const slug = entry.id.replace(/^skill:/u, "");
					try {
						const { status, payload } = await postAction({
							action: "skill.export",
							payload: { slug }
						});
						if (status !== 200) return;
						const bundle = payload.value?.bundle;
						if (bundle?.body === void 0) return;
						setSkillDetail({
							entry,
							spec: {
								slug: bundle.slug ?? slug,
								name: bundle.name ?? entry.name,
								description: bundle.description ?? "",
								body: bundle.body
							}
						});
					} catch {}
					return;
				}
				setDetailSpec(void 0);
				setDetailEntry(entry);
				if (entry.kind !== "expert" || entry.origin !== "local") return;
				const id = entry.source?.ref ?? entry.id.replace(/^expert:/u, "");
				try {
					const { status, payload } = await postAction({
						action: "expert.export",
						payload: { id }
					});
					if (status !== 200) return;
					const bundle = payload?.value?.bundle;
					if (bundle === void 0) return;
					setDetailSpec({
						skills: Array.isArray(bundle.skills) ? bundle.skills.filter((s) => typeof s === "string") : [],
						examples: Array.isArray(bundle.examples) ? bundle.examples.filter((s) => typeof s === "string") : [],
						tools: bundle.tools ?? {}
					});
				} catch {}
			}, []);
			/** 测试 MCP 连接器：真实 initialize + tools/list（8s 超时，只读）。 */
			const onTestConnector = (0, react.useCallback)(async (ref) => {
				setNotice(null);
				setBusy(true);
				try {
					const { status, payload } = await postAction({
						action: "connector.test",
						payload: { slug: ref }
					});
					if (status !== 200) {
						setNotice({
							ok: false,
							text: status === 202 ? "需要审批" : `测试失败：HTTP ${status}`
						});
						return;
					}
					const result = payload.value?.connector;
					if (result === void 0) {
						setNotice({
							ok: false,
							text: "测试失败：返回里没有结果"
						});
						return;
					}
					setTestResults((current) => ({
						...current,
						[ref]: result
					}));
					if (result.ok) {
						toastSeq.current += 1;
						setToast({
							id: toastSeq.current,
							ok: true,
							text: `测试通过：${result.tools?.length ?? 0} 个工具（${result.ms}ms）`,
							tools: [...result.tools ?? []],
							slug: ref
						});
					} else setNotice({
						ok: false,
						text: `连接失败：${result.error ?? "未知原因"}`
					});
				} finally {
					setBusy(false);
				}
			}, []);
			/** 召唤本地专家：建/复用空白会话 → 绑定 preset → 跳过去；成功后记「最近使用」。 */
			const onUse = (0, react.useCallback)(async (presetId, entryId) => {
				if (onUseExpert === void 0) return;
				setNotice(null);
				setBusy(true);
				try {
					const result = await onUseExpert(presetId);
					if (result.ok) {
						const next = markRecent(prefs, entryId);
						setPrefs(next);
						writeExpertPrefs(typeof localStorage === "undefined" ? void 0 : localStorage, next);
					}
					setNotice({
						ok: result.ok,
						text: result.text
					});
				} finally {
					setBusy(false);
				}
			}, [onUseExpert, prefs]);
			/** 置顶 / 取消置顶（本地偏好）。 */
			const onPin = (0, react.useCallback)((id) => {
				const next = togglePin(prefs, id);
				setPrefs(next);
				writeExpertPrefs(typeof localStorage === "undefined" ? void 0 : localStorage, next);
			}, [prefs]);
			const onExport = (0, react.useCallback)(async (entry) => {
				setNotice(null);
				const isSkill = entry.kind === "skill";
				const key = entry.id.replace(/^skill:/u, "").replace(/^expert:/u, "");
				const { status, payload } = await postAction({
					action: isSkill ? "skill.export" : "expert.export",
					payload: isSkill ? { slug: key } : { id: key }
				});
				if (status !== 200) {
					setNotice({
						ok: false,
						text: `导出失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`
					});
					return;
				}
				const bundle = payload?.value?.bundle;
				const name = `${isSkill ? "skill" : "expert"}-${key}.json`;
				const url = URL.createObjectURL(new Blob([`${JSON.stringify(bundle, void 0, 2)}\n`], { type: "application/json" }));
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = name;
				anchor.click();
				URL.revokeObjectURL(url);
				setNotice({
					ok: true,
					text: `已导出 ${name}`
				});
			}, []);
			/** 导入（宿主权威校验）：成功关对话框；失败把**宿主原话**留在对话框里。 */
			const onImport = (0, react.useCallback)(async (kind, bundle) => {
				setNotice(null);
				setBusy(true);
				try {
					const { status, payload } = await postAction({
						action: `${kind}.import`,
						payload: { bundle }
					});
					if (status === 200) {
						setImporting(null);
						await load();
						setNotice({
							ok: true,
							text: `已导入（${kind === "skill" ? "技能" : "专家"}）`
						});
						return {
							ok: true,
							message: "已导入"
						};
					}
					const message = status === 202 ? "需要审批（服务端未批准）" : `导入失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ""}`;
					setNotice({
						ok: false,
						text: message
					});
					return {
						ok: false,
						message
					};
				} finally {
					setBusy(false);
				}
			}, [load]);
			if (state.status === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: ConsolePage_module_css_default.page,
				children: "加载中…"
			});
			if (state.status === "error") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ConsolePage_module_css_default.page,
				children: ["读取失败：", state.error]
			});
			const byKind = groupByKind(state.entries ?? []);
			const active = TABS.find((t) => t.kind === tab) ?? TABS[0];
			const kindList = byKind[active.kind] ?? [];
			const categories = categoriesOf(kindList);
			/** 新建专家时可勾选的技能（仅本产品 provider 的技能；内核 Word/Excel/PPT 不在此列、也不受过滤）。 */
			const skillOptions = (byKind.skill ?? []).filter((entry) => entry.source?.kind === "skill-provider").map((entry) => ({
				id: entry.id,
				name: entry.name
			}));
			const filtered = filterEntries(kindList, view, category, state.enabled ?? {}, query);
			const list = active.kind === "expert" ? availableFirst(orderExperts(filtered, prefs), (entry) => entry.source?.ref, state.presetHealth) : filtered;
			const createAction = active.kind === "skill" ? "skill.create" : active.kind === "expert" ? "expert.create" : "connector.install";
			const creatable = !!state.decisions?.[createAction]?.allowed;
			const canConfigureConnector = !!state.decisions?.["connector.install"]?.allowed;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ConsolePage_module_css_default.page,
				ref: pageRef,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: ConsolePage_module_css_default.head,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
							className: ConsolePage_module_css_default.title,
							children: "专家 · 技能 · 连接器"
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: ConsolePage_module_css_default.tabs,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LineTabs, {
							items: TAB_ITEMS,
							value: tab,
							label: "能力类型",
							onChange: (v) => {
								setTab(v);
								setCategory(null);
								setNotice(null);
							}
						})
					}),
					toast === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: toast.text,
						anchor: pageRef.current,
						...toast.ok ? { tone: "success" } : { icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ConsolePage_module_css_default.toastWarn,
							"aria-hidden": true,
							children: "!"
						}) },
						holdMs: toast.ok ? 4e3 : 8e3,
						actions: [...toast.tools === void 0 ? [] : [{
							label: "查看工具",
							onClick: () => {
								setToolList({
									slug: toast.slug ?? "",
									tools: toast.tools ?? []
								});
							}
						}], {
							label: "关闭",
							onClick: () => {
								setToast(null);
							}
						}],
						onDone: () => {
							setToast(null);
						}
					}, toast.id),
					tab === "team" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TeamSection, {
						teams: state.teams ?? [],
						canCreate: !!state.decisions?.["team.create"]?.allowed,
						canExport: !!state.decisions?.["team.export"]?.allowed,
						canUse: onUseExpert !== void 0,
						expertOptions: (byKind.expert ?? []).filter((entry) => entry.origin === "local" && (entry.source?.ref ?? "") !== "").map((entry) => ({
							id: entry.source?.ref ?? "",
							name: entry.name
						})),
						presetHealth: state.presetHealth,
						submit: postAction,
						onCreated: load,
						onUse: (presetId) => {
							onUse(presetId);
						},
						notify: (ok, text) => setNotice({
							ok,
							text
						})
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ConsolePage_module_css_default.toolbar,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.SegmentedControl, {
									id: "office-console-view",
									value: view,
									options: VIEW_OPTIONS,
									label: "市场 / 已安装",
									onChange: (v) => {
										setView(v);
										setNotice(null);
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "搜索名称 / 描述 / 标签",
									"aria-label": "搜索能力"
								}),
								categories.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: ConsolePage_module_css_default.categories,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Pill, {
										active: category === null,
										onClick: () => setCategory(null),
										children: "全部"
									}), categories.map((c) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Pill, {
										active: category === c,
										onClick: () => setCategory(c),
										children: c
									}, c))]
								}) : null,
								(state.approvals ?? []).length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									onClick: () => setApprovalOpen(true),
									children: [
										"待审批（",
										state.approvals?.length,
										"）"
									]
								}) : null,
								creatable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: ConsolePage_module_css_default.toolbarActions,
									children: active.kind === "connector" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "primary",
										size: "sm",
										onClick: () => setConnectorDialog({ mode: "create" }),
										children: "＋ 新建连接器"
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "primary",
										size: "sm",
										onClick: () => {
											if (active.kind === "skill") setCreating(true);
											else setExpertDialog({
												mode: "create",
												key: Date.now()
											});
										},
										children: active.kind === "skill" ? "＋ 新建技能" : "＋ 新建专家"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										onClick: () => setImporting(active.kind === "skill" ? "skill" : "expert"),
										children: active.kind === "skill" ? "导入技能" : "导入专家"
									})] })
								}) : null
							]
						}),
						active.kind === "expert" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: ConsolePage_module_css_default.hint,
							children: "点「使用」会在新会话绑定该专家：新会话输入框上方会出现专家名，点它可随时切换。"
						}) : null,
						list.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: ConsolePage_module_css_default.empty,
							children: view === "installed" ? `暂无已安装的${active.label}` : `暂无${active.label}`
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: ConsolePage_module_css_default.grid,
							children: list.map((entry) => {
								const enabled = !!state.enabled?.[entry.id];
								const canAct = !!state.decisions?.[actionNameOf(entry, enabled)]?.allowed;
								const exportKey = entry.kind === "skill" ? "skill.export" : "expert.export";
								const canExport = entry.origin === "local" && !!state.decisions?.[exportKey]?.allowed;
								const canConfigure = entry.kind === "connector" && entry.origin !== "local" && canConfigureConnector;
								const canEdit = entry.kind === "expert" && entry.origin === "local" && !!state.decisions?.["expert.update"]?.allowed;
								const canEditSkill = entry.kind === "skill" && entry.origin === "local" && !!state.decisions?.["skill.update"]?.allowed;
								const canEditConnector = entry.kind === "connector" && entry.origin === "local" && !!state.decisions?.["connector.install"]?.allowed;
								const disabledSkill = entry.kind === "skill" && (state.disabledSkills ?? []).includes(entry.id.replace(/^skill:/u, ""));
								const canTest = entry.kind === "connector" && entry.source?.kind === "mcp" && enabled && !!state.decisions?.["connector.test"]?.allowed;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EntryCard, {
									entry,
									enabled,
									canAct,
									canExport,
									canConfigure,
									canEdit,
									canEditSkill,
									canEditConnector,
									canTest,
									pinned: prefs.pinned.includes(entry.id),
									recent: prefs.recent.includes(entry.id),
									presetStatus: presetStateOf(state.presetHealth, entry.source?.ref),
									testResult: testResults[entry.source?.ref ?? entry.id.replace(/^connector:/u, "")],
									health: state.connectorHealth?.[entry.source?.ref ?? entry.id.replace(/^connector:/u, "")],
									disabledSkill,
									onToggleSkill: (name, enabled) => {
										onToggleSkill(name, enabled);
									},
									onToggle,
									onConnector,
									onSkillRemove,
									onExpertRemove,
									onEdit: (entry) => {
										onEditEntry(entry);
									},
									onTest: (ref) => {
										onTestConnector(ref);
									},
									onUse: onUseExpert === void 0 ? void 0 : (presetId, entryId) => {
										onUse(presetId, entryId);
									},
									onPin,
									onDetail: (entry) => {
										openDetail(entry);
									},
									onExport,
									onConfigure: (id) => setConnectorDialog({
										mode: "configure",
										slug: id
									})
								}, entry.id);
							})
						})
					] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CreateSkillDialog, {
						open: creating,
						busy,
						onClose: () => setCreating(false),
						onSubmit: onCreateSkill
					}),
					skillEdit === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CreateSkillDialog, {
						open: true,
						mode: "edit",
						initial: skillEdit.draft,
						busy,
						onClose: () => setSkillEdit(null),
						onSubmit: onUpdateSkill
					}, skillEdit.key),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
						open: toolList !== null,
						title: toolList === null ? "" : `工具清单 · ${toolList.slug}（${toolList.tools.length} 个）`,
						closeLabel: "关闭",
						className: ConsolePage_module_css_default.dialog,
						contentClassName: ConsolePage_module_css_default.dialogScroll,
						onClose: () => setToolList(null),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							onClick: () => setToolList(null),
							children: "关闭"
						}),
						children: toolList === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: ConsolePage_module_css_default.skillList,
							children: toolList.tools.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ConsolePage_module_css_default.muted,
								children: "该连接器没有返回工具"
							}) : toolList.tools.map((name) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: ConsolePage_module_css_default.example,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ConsolePage_module_css_default.exampleText,
									children: name
								})
							}, name))
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
						open: skillRemove !== null,
						title: "删除技能",
						closeLabel: "关闭",
						className: ConsolePage_module_css_default.dialog,
						contentClassName: ConsolePage_module_css_default.dialogScroll,
						onClose: () => setSkillRemove(null),
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							onClick: () => setSkillRemove(null),
							children: "取消"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "primary",
							size: "sm",
							onClick: () => {
								confirmRemoveSkill();
							},
							children: "仍要删除"
						})] }),
						children: skillRemove === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", { children: [
							"技能「",
							skillRemove.name,
							"」正被 ",
							skillRemove.experts.length,
							" 个专家引用：",
							skillRemove.experts.map((expert) => expert.name).join("、"),
							"。删除后这些专家将不再拥有该技能。"
						] })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CreateExpertDialog, {
						open: expertDialog !== null,
						mode: expertDialog?.mode ?? "create",
						initial: expertDialog?.draft,
						busy,
						onClose: () => setExpertDialog(null),
						onSubmit: onSaveExpert,
						skills: skillOptions
					}, expertDialog === null ? "closed" : expertDialog.key),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ImportDialog, {
						kind: importing ?? "skill",
						open: importing !== null,
						busy,
						onClose: () => setImporting(null),
						onImport: (bundle) => onImport(importing ?? "skill", bundle)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectorConfigDialog, {
						open: connectorDialog !== null,
						busy,
						mode: connectorDialog?.mode ?? "configure",
						slug: connectorDialog?.slug,
						onClose: () => setConnectorDialog(null),
						onDone: (message) => {
							setConnectorDialog(null);
							setNotice({
								ok: true,
								text: message
							});
							load();
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ExpertDetailDialog, {
						open: detailEntry !== void 0,
						entry: detailEntry,
						pinned: detailEntry !== void 0 && prefs.pinned.includes(detailEntry.id),
						presetStatus: detailEntry === void 0 ? { kind: "missing" } : presetStateOf(state.presetHealth, detailEntry.source?.ref),
						spec: detailSpec,
						onTogglePin: () => {
							if (detailEntry !== void 0) onPin(detailEntry.id);
						},
						onUse: detailEntry?.kind === "expert" && onUseExpert !== void 0 && presetStateOf(state.presetHealth, detailEntry.source?.ref).kind === "ok" ? () => {
							const entry = detailEntry;
							setDetailEntry(void 0);
							setDetailSpec(void 0);
							onUse(entry.source?.ref ?? entry.id.replace(/^expert:/u, ""), entry.id);
						} : void 0,
						onClose: () => {
							setDetailEntry(void 0);
							setDetailSpec(void 0);
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkillDetailDialog, {
						open: skillDetail !== null,
						entry: skillDetail?.entry,
						spec: skillDetail?.spec,
						onClose: () => setSkillDetail(null)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ApprovalDialog, {
						open: approvalOpen,
						approvals: state.approvals ?? [],
						busy,
						onApprove: (id) => {
							onApprove(id);
						},
						onReject: (id) => {
							onReject(id);
						},
						onClose: () => setApprovalOpen(false)
					})
				]
			});
		}
		// src/client/ComposerResources.tsx
		/**
		* **会话内「添加资源」**：输入框下方（`conversation.composer.dock`）的「＋ 资源」。
		*
		* 只做**技能插入**：把「使用技能：<名称>」插入当前草稿（`captureInsertion + insertText`，不覆盖已输入内容）。
		*
		* 为什么不含专家：内核的 preset 只能在**首轮之前**切换，而 `conversation.composer.dock` 只在
		* 已有会话内容时挂载 ⇒ dock 里选专家必然 `session already started`。专家入口仍走控制台「使用」与
		* hero 的模式 chip（已验证）。
		*/
		function ComposerResources({ inputActions, loadResources }) {
			const [open, setOpen] = (0, react.useState)(false);
			const [skills, setSkills] = (0, react.useState)(null);
			const [message, setMessage] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				let alive = true;
				loadResources().then((next) => {
					if (alive) setSkills(next);
				}).catch(() => {
					if (alive) setSkills([]);
				});
				return () => {
					alive = false;
				};
			}, [loadResources]);
			const items = (skills ?? []).map((skill) => ({
				id: skill.id,
				label: skill.name
			}));
			const choose = (id) => {
				setOpen(false);
				const skill = skills?.find((item) => item.id === id);
				if (skill === void 0) return;
				const span = inputActions.captureInsertion();
				const text = `使用技能「${skill.name}」：`;
				const inserted = inputActions.insertText(text, span);
				setMessage(inserted ? `已插入：${text}` : "插入失败：草稿已变化，请重试");
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ConsolePage_module_css_default.dockResources,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
					open,
					onClose: () => setOpen(false),
					items,
					align: "start",
					side: "top",
					portal: true,
					onSelect: choose,
					anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "ghost",
						size: "sm",
						"aria-label": "添加资源",
						onClick: () => setOpen((value) => !value),
						children: "＋ 资源"
					})
				}), message === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ConsolePage_module_css_default.dockMessage,
					children: message
				})]
			});
		}
		// src/client/index.tsx
		/** 必需服务：UI 槽位注册表 + Remote 根与 agent preset 命名空间。 */
		const inject = [
			"slots",
			"remote",
			"remote.agentPresets"
		];
		/** 侧栏图标：三类资源（技能/专家/连接器）—— 16×16 / 线宽 1.2 / 圆角（对齐 WorkBuddy）。 */
		function ConsoleIcon() {
			const s = {
				stroke: "currentColor",
				strokeWidth: 1.2,
				fill: "none"
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: 16,
				height: 16,
				viewBox: "0 0 16 16",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: 1.6,
						y: 1.6,
						width: 5.2,
						height: 5.2,
						rx: 1.6,
						...s
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: 9.2,
						y: 1.6,
						width: 5.2,
						height: 5.2,
						rx: 1.6,
						...s
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: 1.6,
						y: 9.2,
						width: 5.2,
						height: 5.2,
						rx: 1.6,
						...s
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: 11.8,
						cy: 11.8,
						r: 2.6,
						...s
					})
				]
			});
		}
		/**
		* 挂 office-console 控制台：`main` 面板（key `office-console`）+ `sidebar.panellist` 入口。
		* @param ctx - 客户端根上下文。
		*/
		function apply(ctx) {
			/**
			* 召唤专家：建/复用最近工作区的空白会话 → 绑定 preset → 打开会话。
			* 服务在点击时惰性取（控制台不因某个服务晚到而整块不激活）。
			* @param id - 专家 preset id（目录条目的 `source.ref`）。
			* @returns 给界面的提示。
			*/
			const useExpert = async (id) => {
				const workspaces = ctx.get("workspaces");
				const sessions = ctx.get("sessions");
				const uiWorkspace = ctx.get("uiWorkspace");
				const remote = ctx.remote;
				if (workspaces === void 0 || sessions === void 0 || uiWorkspace === void 0 || remote?.agentPresets === void 0) return {
					ok: false,
					text: "会话服务未就绪，请稍后重试"
				};
				const workspaceId = recentWorkspaceId(workspaces.list.getSnapshot().items, sessions.list.getSnapshot().byId);
				if (workspaceId === void 0) return {
					ok: false,
					text: "请先选择一个工作区"
				};
				try {
					const sessionId = await uiWorkspace.connectWorkspace(workspaceId);
					const selected = await remote.agentPresets.select(sessionId, id);
					if (!selected.ok) return {
						ok: false,
						text: `专家当前不可用：${selected.error.message ?? "未知原因"}`
					};
					uiWorkspace.openSession(sessionId);
					return {
						ok: true,
						text: "已召唤专家，正在打开新会话"
					};
				} catch (error) {
					return {
						ok: false,
						text: `召唤失败：${String(error?.message ?? error)}`
					};
				}
			};
			/** 读 preset roster 的健康状态（供控制台标「不可用/未注册」）。 */
			const loadPresetHealth = async () => {
				const remote = ctx.remote;
				if (remote?.agentPresets === void 0) return {};
				try {
					const result = await remote.agentPresets.list();
					return result.ok ? presetHealthOf(result.value.presets) : {};
				} catch {
					return {};
				}
			};
			const ConsoleWithUse = () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConsolePage, {
				onUseExpert: useExpert,
				loadPresetHealth
			});
			ctx.slots.inject("main", () => ctx.slots.register({
				name: "main",
				key: "office-console"
			}, ConsoleWithUse));
			ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
				name: "sidebar.panellist",
				id: "office-console",
				order: 98,
				label: () => "专家·技能·连接器"
			}, ConsoleIcon));
			/** 会话内「＋ 资源」：目录里的技能。 */
			const loadComposerResources = async () => {
				try {
					return ((await (await fetch("/office/catalog", { credentials: "same-origin" })).json()).entries ?? []).filter((entry) => entry.kind === "skill").map((entry) => ({
						id: entry.id.replace(/^skill:/u, ""),
						name: entry.name
					}));
				} catch {
					return [];
				}
			};
			ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
				name: "conversation.composer.dock",
				id: "office-resources",
				order: 40,
				label: () => "添加资源",
				inject: () => ({ loadResources: loadComposerResources })
			}, ComposerResources));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
