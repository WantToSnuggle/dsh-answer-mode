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
		// \0dsh-css:C:\Users\Deaf\Documents\deepseek-harness\default-workspace\fork\src\client\StyleSelect.module.css.mjs
		const css = "._5n5bDq_trigger{min-width:0;max-width:220px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:24px;outline:none;align-items:center;gap:4px;padding:0 4px 0 8px;font-size:13px;font-weight:500;line-height:20px;display:flex}._5n5bDq_trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}._5n5bDq_trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}._5n5bDq_trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}._5n5bDq_triggerLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}._5n5bDq_triggerLabelCjk{font-size:12px}._5n5bDq_option{align-items:center;gap:8px;width:100%;min-width:0;display:flex}._5n5bDq_optionName{max-width:42%;color:var(--dsw-alias-label-primary);text-overflow:ellipsis;white-space:nowrap;flex:none;overflow:hidden}._5n5bDq_optionDescription{min-width:0;color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;flex:1;overflow:hidden}._5n5bDq_optionCjk{font-size:13px}._5n5bDq_optionBadge{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);white-space:nowrap;border-radius:8px;flex:none;margin-left:auto;padding:0 6px;font-size:12px;line-height:18px}._5n5bDq_chevron{color:var(--dsw-alias-label-caption);flex:none;transition:transform .12s;display:inline-flex}._5n5bDq_chevronOpen{transform:rotate(180deg)}._5n5bDq_error{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}";
		const tagId = "dsh-answer-mode/StyleSelect.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-answer-mode";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var StyleSelect_module_css_default = {
			"chevron": "_5n5bDq_chevron",
			"chevronOpen": "_5n5bDq_chevronOpen",
			"error": "_5n5bDq_error",
			"option": "_5n5bDq_option",
			"optionBadge": "_5n5bDq_optionBadge",
			"optionCjk": "_5n5bDq_optionCjk",
			"optionDescription": "_5n5bDq_optionDescription",
			"optionName": "_5n5bDq_optionName",
			"trigger": "_5n5bDq_trigger",
			"triggerLabel": "_5n5bDq_triggerLabel",
			"triggerLabelCjk": "_5n5bDq_triggerLabelCjk"
		};
		// src/client/StyleSelect.tsx
		/** The footer row that stores the current choice as the new-session default. */
		const SET_DEFAULT_ID = "__set-default__";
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
		function containsCjk(value) {
			return /[\u3400-\u9fff]/.test(value);
		}
		/** Merge the internal axes into the one public choice order. */
		function answerModeOptions(styleView, methodView, t) {
			const styles = new Map((styleView?.options ?? []).map((option) => [option.value, option]));
			const methods = new Map((methodView?.options ?? []).map((option) => [option.value, option]));
			return [
				["style", "default"],
				["style", "eli5"],
				["style", "adhd-friendly"],
				["method", "interview"],
				["method", "feynman"],
				["style", "bluf"],
				["style", "layers"],
				["method", "rubber-duck"]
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
			options.find((option) => option.id === defaultId);
			if (sessionId === void 0 || chooseValue === void 0) return null;
			const badgeLabel = t?.("default.badge") ?? "New-session default";
			const itemOf = (option) => ({
				id: option.id,
				label: h("span", { className: StyleSelect_module_css_default.option }, h("span", { className: clsx(StyleSelect_module_css_default.optionName, containsCjk(option.name) && StyleSelect_module_css_default.optionCjk) }, option.name), h("span", { className: clsx(StyleSelect_module_css_default.optionDescription, containsCjk(option.description) && StyleSelect_module_css_default.optionCjk) }, option.description), option.id === defaultId && h("span", { className: clsx(StyleSelect_module_css_default.optionBadge, containsCjk(badgeLabel) && StyleSelect_module_css_default.optionCjk) }, badgeLabel))
			});
			const plainOption = options.find((option) => option.value === "default");
			const styleOptions = options.filter((option) => option.kind === "style" && option.value !== "default");
			const methodOptions = options.filter((option) => option.kind === "method");
			const items = [
				...plainOption === void 0 ? [] : [itemOf(plainOption)],
				{
					type: "separator",
					id: "separator-default"
				},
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
			const setDefaultLabel = t?.("default.set") ?? "Use for new sessions";
			const footer = setDefault === void 0 ? [] : [{
				id: SET_DEFAULT_ID,
				disabled: busy || defaultId === currentId,
				label: h("span", { className: StyleSelect_module_css_default.option }, h("span", { className: clsx(StyleSelect_module_css_default.optionName, containsCjk(setDefaultLabel) && StyleSelect_module_css_default.optionCjk) }, setDefaultLabel))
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
				}, h("span", { className: clsx(StyleSelect_module_css_default.triggerLabel, containsCjk(currentLabel) && StyleSelect_module_css_default.triggerLabelCjk) }, currentLabel), h(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: clsx(StyleSelect_module_css_default.chevron, open && StyleSelect_module_css_default.chevronOpen) }))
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
			"method.off": "默认",
			"method.off.description": "不使用额外的对话方法",
			"method.interview": "访谈梳理",
			"method.interview.description": "逐个提问，帮我把模糊想法说清楚",
			"method.feynman": "费曼学习",
			"method.feynman.description": "通过复述和纠错，让我真正理解",
			"method.rubber-duck": "橡皮鸭",
			"method.rubber-duck.description": "通过追问，帮我发现哪里没想清楚",
			"error.failed": "切换失败",
			"default.badge": "新会话默认",
			"default.set": "设为新会话默认"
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
			"method.off": "Default",
			"method.off.description": "Use no additional conversation method",
			"method.interview": "Clarify my idea",
			"method.interview.description": "Ask one question at a time and make my fuzzy idea clear",
			"method.feynman": "Feynman learning",
			"method.feynman.description": "Use teach-back and correction to build real understanding",
			"method.rubber-duck": "Rubber duck",
			"method.rubber-duck.description": "Question my reasoning until the unclear part appears",
			"error.failed": "Failed to switch",
			"default.badge": "New-session default",
			"default.set": "Use for new sessions"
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