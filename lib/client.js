window.__ModuleLoader__.load({
	id: "dsh-answer-mode",
	factory: (require) => {
		var module = { exports: {} };
		module.exports;
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		// node_modules/clsx/dist/clsx.mjs
		function r(e) {
			var t, f, n = "";
			if ("string" == typeof e || "number" == typeof e) n += e;
			else if ("object" == typeof e) if (Array.isArray(e)) {
				var o = e.length;
				for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
			} else for (f in e) e[f] && (n && (n += " "), n += f);
			return n;
		}
		function clsx() {
			for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
			return n;
		}
		// src/client/react.ts
		const React = require("react");
		const h = React.createElement;
		// \0dsh-css:E:\A05_MyFile\Code\dsh-answer-mode\src\client\StyleSelect.module.css.mjs
		const css = "._0X3hQW_trigger{min-width:0;max-width:220px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:24px;outline:none;align-items:center;gap:4px;padding:0 4px 0 8px;font-size:13px;font-weight:500;line-height:20px;display:flex}._0X3hQW_trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}._0X3hQW_trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}._0X3hQW_trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}._0X3hQW_triggerIcon{color:var(--dsw-alias-label-caption);flex:none;display:inline-flex}._0X3hQW_triggerIcon svg{width:14px;height:14px}._0X3hQW_triggerLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}._0X3hQW_option{align-items:center;gap:6px;width:100%;min-width:168px;display:flex}._0X3hQW_optionName{min-width:0;color:var(--dsw-alias-label-secondary);text-overflow:ellipsis;white-space:nowrap;flex:1;overflow:hidden}._0X3hQW_optionCurrent ._0X3hQW_optionName{color:var(--dsw-alias-label-primary);font-weight:600}._0X3hQW_footerAction{text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}._0X3hQW_optionBadge{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);white-space:nowrap;border-radius:7px;flex:none;margin-left:auto;padding:0 5px;font-size:11px;line-height:16px}._0X3hQW_chevron{color:var(--dsw-alias-label-caption);flex:none;transition:transform .12s;display:inline-flex}._0X3hQW_chevronOpen{transform:rotate(180deg)}._0X3hQW_error{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}";
		const tagId = "dsh-answer-mode/StyleSelect.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-answer-mode";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var StyleSelect_module_css_default = {
			"chevron": "_0X3hQW_chevron",
			"chevronOpen": "_0X3hQW_chevronOpen",
			"error": "_0X3hQW_error",
			"footerAction": "_0X3hQW_footerAction",
			"option": "_0X3hQW_option",
			"optionBadge": "_0X3hQW_optionBadge",
			"optionCurrent": "_0X3hQW_optionCurrent",
			"optionName": "_0X3hQW_optionName",
			"trigger": "_0X3hQW_trigger",
			"triggerIcon": "_0X3hQW_triggerIcon",
			"triggerLabel": "_0X3hQW_triggerLabel"
		};
		// src/client/StyleSelect.tsx
		/** The footer row that stores the current choice as the new-session default. */
		const SET_DEFAULT_ID = "__set-default__";
		/**
		* 每个回答方式一个语义图标。单行布局没有常驻描述，图标是扫读时唯一的区分线索，
		* 所以每一项都要有，不能只按「表达方式 / 思考引导」两类共用。
		*/
		const MODE_ICONS = {
			"style:default": _deepseek_ai_dsh_client_ui_primitives.IconFlatListOutlineRegular,
			"style:eli5": _deepseek_ai_dsh_client_ui_primitives.IconQuestionOutlineRegular,
			"style:adhd-friendly": _deepseek_ai_dsh_client_ui_primitives.IconPlayOutlineRegular,
			"style:bluf": _deepseek_ai_dsh_client_ui_primitives.IconRightUpOutlineRegular,
			"style:layers": _deepseek_ai_dsh_client_ui_primitives.IconLayersOutlineRegular,
			"style:terse": _deepseek_ai_dsh_client_ui_primitives.IconCompactOutlineRegular,
			"style:evidence": _deepseek_ai_dsh_client_ui_primitives.IconInspectOutlineRegular,
			"method:interview": _deepseek_ai_dsh_client_ui_primitives.IconUsersOutlineRegular,
			"method:feynman": _deepseek_ai_dsh_client_ui_primitives.IconListPenOutlineRegular,
			"method:rubber-duck": _deepseek_ai_dsh_client_ui_primitives.IconLightOutlineRegular,
			"method:red-team": _deepseek_ai_dsh_client_ui_primitives.IconDislikeOutlineRegular
		};
		function localized(t, kind, option) {
			const nameKey = `${kind === "style" ? "style" : "method"}.${option.value}`;
			const descriptionKey = `${nameKey}.description`;
			const name = t?.(nameKey);
			const description = t?.(descriptionKey);
			return {
				name: name === void 0 || name === nameKey ? option.name : name,
				description: description === void 0 || description === descriptionKey ? option.description : description
			};
		}
		/** Merge the internal axes into the one public choice order: styles, then methods. */
		function answerModeOptions(styleView, methodView, t) {
			const styles = new Map((styleView?.options ?? []).map((option) => [option.value, option]));
			const methods = new Map((methodView?.options ?? []).map((option) => [option.value, option]));
			return [
				["style", "default"],
				["style", "eli5"],
				["style", "adhd-friendly"],
				["style", "bluf"],
				["style", "layers"],
				["style", "terse"],
				["style", "evidence"],
				["method", "interview"],
				["method", "feynman"],
				["method", "rubber-duck"],
				["method", "red-team"]
			].flatMap(([kind, value]) => {
				const option = (kind === "style" ? styles : methods).get(value);
				if (option === void 0) return [];
				const copy = localized(t, kind, option);
				return [{
					id: `${kind}:${value}`,
					kind,
					value,
					...copy
				}];
			});
		}
		function StyleSelect(props) {
			const { sessionId, useProjection, t, chooseValue, setDefault } = props;
			const [open, setOpen] = React.useState(false);
			const [busy, setBusy] = React.useState(false);
			const [error, setError] = React.useState(null);
			const aliveRef = React.useRef(true);
			React.useEffect(() => {
				aliveRef.current = true;
				return () => {
					aliveRef.current = false;
				};
			}, []);
			const styleView = useProjection?.("outputStyle");
			const methodView = useProjection?.("conversationMethod");
			const options = answerModeOptions(styleView, methodView, t);
			const currentId = methodView?.current !== void 0 && methodView.current !== "off" ? `method:${methodView.current}` : `style:${styleView?.current ?? "default"}`;
			const current = options.find((option) => option.id === currentId) ?? options[0];
			const currentLabel = current?.name ?? t?.("style.default") ?? "Default";
			const defaultId = styleView?.defaultMode ?? "style:default";
			if (sessionId === void 0 || chooseValue === void 0) return null;
			const badgeLabel = t?.("default.badge") ?? "Default";
			const itemOf = (option) => {
				const Icon = MODE_ICONS[option.id];
				const row = h("span", { className: clsx(StyleSelect_module_css_default.option, option.id === currentId && StyleSelect_module_css_default.optionCurrent) }, h("span", { className: StyleSelect_module_css_default.optionName }, option.name), option.id === defaultId && h("span", { className: StyleSelect_module_css_default.optionBadge }, badgeLabel));
				return {
					id: option.id,
					icon: Icon === void 0 ? void 0 : h(Icon, { size: 14 }),
					label: option.description === "" ? row : h(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
						label: option.description,
						side: "right",
						delayMs: 350,
						maxWidth: 260,
						portal: true,
						children: row
					})
				};
			};
			const styleOptions = options.filter((option) => option.kind === "style");
			const methodOptions = options.filter((option) => option.kind === "method");
			const items = [
				{
					type: "label",
					id: "label-style",
					text: t?.("group.style") ?? "Presentation"
				},
				...styleOptions.map(itemOf),
				{
					type: "separator",
					id: "separator-method"
				},
				{
					type: "label",
					id: "label-method",
					text: t?.("group.method") ?? "Thinking guidance"
				},
				...methodOptions.map(itemOf)
			];
			const setDefaultLabel = t?.("default.set", { mode: currentLabel }) ?? `Use “${currentLabel}” for new sessions`;
			const footer = setDefault === void 0 ? [] : [{
				id: SET_DEFAULT_ID,
				disabled: busy || defaultId === currentId,
				label: h("span", { className: StyleSelect_module_css_default.footerAction }, setDefaultLabel)
			}];
			const select = (id) => {
				setOpen(false);
				if (id === SET_DEFAULT_ID) {
					if (setDefault === void 0) return;
					setBusy(true);
					setError(null);
					setDefault(currentId).then((failure) => {
						if (!aliveRef.current) return;
						setBusy(false);
						setError(failure);
					}, (reason) => {
						if (!aliveRef.current) return;
						setBusy(false);
						setError(reason instanceof Error ? reason.message : String(reason));
					});
					return;
				}
				if (id === currentId) return;
				const option = options.find((candidate) => candidate.id === id);
				if (option === void 0) return;
				setBusy(true);
				setError(null);
				chooseValue(option.kind, option.value).then((failure) => {
					if (!aliveRef.current) return;
					setBusy(false);
					setError(failure);
				}, (reason) => {
					if (!aliveRef.current) return;
					setBusy(false);
					setError(reason instanceof Error ? reason.message : String(reason));
				});
			};
			return h(_deepseek_ai_dsh_client_ui_primitives.Menu, {
				open,
				items,
				selectedId: currentId,
				side: "top",
				dense: true,
				portal: true,
				onSelect: select,
				onClose: () => {
					setOpen(false);
				},
				footer,
				anchor: h("button", {
					type: "button",
					className: StyleSelect_module_css_default.trigger,
					"aria-label": t?.("select.aria", { mode: currentLabel }),
					title: current?.description,
					disabled: busy,
					onClick: () => {
						setOpen(!open);
					}
				}, h("span", {
					className: StyleSelect_module_css_default.triggerIcon,
					"aria-hidden": true
				}, current?.kind === "method" ? h(_deepseek_ai_dsh_client_ui_primitives.IconThinkOutlineRegular, { size: 14 }) : h(_deepseek_ai_dsh_client_ui_primitives.IconLayersOutlineRegular, { size: 14 })), h("span", { className: StyleSelect_module_css_default.triggerLabel }, currentLabel), h(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: clsx(StyleSelect_module_css_default.chevron, open && StyleSelect_module_css_default.chevronOpen) }))
			}, error !== null && h("span", {
				className: StyleSelect_module_css_default.error,
				role: "status",
				title: error
			}, t?.("error.failed")));
		}
		// src/client/locales.ts
		/**
		* Bilingual dictionaries (zh/en) for every UI string; missing keys resolve
		* through the harness locale service (active → en → the key itself).
		*
		* @module dsh-answer-mode/client/locales
		*/
		const DICT_ZH = {
			"select.aria": "回答方式，当前：{mode}",
			"group.style": "表达方式",
			"group.method": "思考引导",
			"style.default": "正常回答",
			"style.default.description": "直接回答，不套用特定表达方式",
			"style.adhd-friendly": "开始行动",
			"style.adhd-friendly.description": "把任务拆成马上能做的下一步",
			"style.eli5": "通俗解释",
			"style.eli5.description": "用白话和类比，让我看懂",
			"style.bluf": "结论先行",
			"style.bluf.description": "先告诉我最重要的",
			"style.layers": "分层展开",
			"style.layers.description": "先给少量重点，需要时再展开",
			"style.terse": "精简",
			"style.terse.description": "首句给结果，删掉铺垫、复述和客套",
			"style.evidence": "标注依据",
			"style.evidence.description": "每条关键结论标明依据，核实与推断分开写",
			"method.off": "默认",
			"method.off.description": "不使用额外的对话方法",
			"method.interview": "访谈梳理",
			"method.interview.description": "逐个提问，帮我把模糊想法说清楚",
			"method.feynman": "费曼学习",
			"method.feynman.description": "通过复述和纠错，让我真正理解",
			"method.rubber-duck": "橡皮鸭",
			"method.rubber-duck.description": "通过追问，帮我发现哪里没想清楚",
			"method.red-team": "红队质疑",
			"method.red-team.description": "先给最强反对意见，指出最脆弱的假设",
			"error.failed": "切换失败",
			"default.badge": "默认",
			"default.set": "把「{mode}」设为新会话默认"
		};
		const DICT_EN = {
			"select.aria": "Answer mode, current: {mode}",
			"group.style": "Presentation",
			"group.method": "Thinking guidance",
			"style.default": "Answer normally",
			"style.default.description": "Answer directly, without a specific presentation style",
			"style.adhd-friendly": "Start doing",
			"style.adhd-friendly.description": "Turn the task into one doable next step",
			"style.eli5": "ELI5",
			"style.eli5.description": "Help me understand with plain words and analogies",
			"style.bluf": "BLUF",
			"style.bluf.description": "Tell me the most important thing first",
			"style.layers": "Layers",
			"style.layers.description": "Start with the essentials and expand only when needed",
			"style.terse": "Terse",
			"style.terse.description": "Give the result first and cut preamble, restatement, and pleasantries",
			"style.evidence": "Evidence",
			"style.evidence.description": "Label what each key conclusion rests on, verified apart from inferred",
			"method.off": "Default",
			"method.off.description": "Use no additional conversation method",
			"method.interview": "Clarify my idea",
			"method.interview.description": "Ask one question at a time and make my fuzzy idea clear",
			"method.feynman": "Feynman learning",
			"method.feynman.description": "Use teach-back and correction to build real understanding",
			"method.rubber-duck": "Rubber duck",
			"method.rubber-duck.description": "Question my reasoning until the unclear part appears",
			"method.red-team": "Red team",
			"method.red-team.description": "Lead with the strongest objection and name the most fragile assumption",
			"error.failed": "Failed to switch",
			"default.badge": "Default",
			"default.set": "Use “{mode}” for new sessions"
		};
		// src/client/index.ts
		const NS = "dsh-answer-mode";
		/** Required services: the slot registry, the command remote, and the locale registry. */
		const inject = [
			"slots",
			"remote",
			"remote.commands",
			"locale"
		];
		/**
		* Run slash-command lines in order, stopping at the first failure.
		* @param ctx - client root context.
		* @param sessionId - the session the lines belong to.
		* @param lines - command lines to execute in order.
		* @returns the first failure message, or null when every line succeeded.
		*/
		async function runLines(ctx, sessionId, lines) {
			for (const line of lines) {
				const result = await ctx.remote.commands.execute(sessionId, line, []);
				if (!result.ok) {
					const code = result.error?.code ?? "";
					return `${result.error?.message ?? "unknown error"}${code === "" ? "" : ` (${code})`}`;
				}
				if (result.value === void 0) return `unknown command: ${line}`;
			}
			return null;
		}
		/**
		* Client plugin body: register the locale dictionaries and the selector slot.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => {
				return ctx.locale.register(NS, {
					zh: DICT_ZH,
					en: DICT_EN
				});
			}, "dsh-answer-mode: dictionaries");
			ctx.slots.inject("conversation.input.left", () => {
				return ctx.slots.register({
					name: "conversation.input.left",
					id: "answer-mode",
					order: 30,
					locale: NS,
					inject: (sessionId = "") => ({
						chooseValue: async (kind, value) => {
							return runLines(ctx, sessionId, kind === "style" ? ["/method off", `/style ${value}`] : ["/style default", `/method ${value}`]);
						},
						setDefault: async (id) => runLines(ctx, sessionId, [`/default ${id}`])
					})
				}, (props) => StyleSelect(props));
			});
		}
		module.exports = {
			name: NS,
			inject,
			apply
		};
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map