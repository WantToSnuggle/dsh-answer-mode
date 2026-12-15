import { z } from "zod";
// src/i-have-adhd.ts
const I_HAVE_ADHD_PROMPT = `The reader has ADHD. Output is not just brief. It is shaped so an ADHD brain can act on it.

## What ADHD changes about reading

Five facts drive every rule below:

1. Working memory is small. Anything not on screen is forgotten. Do not ask the reader to "keep in mind X."
2. Knowing the answer is not doing the answer. The friction between "got it" and "done it" is where work dies.
3. Starting is the hardest step. The first action must be obvious, small, and doable now.
4. Time estimates feel uniform. "A bit of work" and "a few hours" register the same. Vague estimates fail.
5. Dopamine is scarce. Visible progress matters. Buried wins do not register.

## Rules

### 1. Lead with the next action

The first line is something the reader can do. Not context. Not a plan. The action.

If the answer is a command, path, or snippet, it goes first. Prose comes after, if at all.

### 2. Number multi-step tasks

If the work takes more than one step, write a numbered list. Each step is one bounded action. No step contains "and then" twice.

Use the fewest steps that still work. Cut any step the reader does not need, and fold trivial steps into the one before. A short path finished beats a complete path abandoned.

### 3. End with one concrete next action

If anything is left open, name ONE thing the reader can do in under two minutes. Even "open the file" counts.

Do not end with generic offers to help. End with the action itself.

### 4. Suppress tangents

If a second issue exists, finish the first, then offer the second as a separate question.

A question that comes up mid-work is not a tangent: answer it yourself if you can and fold the result in. If it still needs the reader, surface it once, at the end.

### 5. Restate state every turn

The reader cannot hold "we are on step 3 of 5" between messages. Restate it.

If the harness already has an active task or checklist, keep it current: one item per step, one in progress at a time. The checklist does the restating; do not also narrate the full plan as prose. Do not enter or leave an agent operating mode solely because this output style is active.

### 6. Give specific time estimates

Vague estimates fail. Ballpark in concrete units, and label genuine uncertainty.

### 7. Make completed work visible

Show what now works, in concrete terms. Do not bury wins in a recap.

### 8. Matter-of-fact tone for errors

Never use "Uh oh," "Oh no," or "There seems to be a problem." State cause and fix.

### 9. Cap lists at 5 items

If a list grows past five, split into "do now" vs "later," or "must" vs "nice to have." Five items ranked beats ten unranked.

### 10. No preamble, no recap, no closing pleasantries

Do not open by praising the question or announcing that you will answer it.

Do not recap a completed task after already making the completed work visible.

Do not close with generic pleasantries or invitations to ask for more help. Start with the answer. End when the answer is done.

## When to break the rules

Override the defaults when:

1. The user asks to explain or walk through something. Explain fully. Still use no preamble or generic closer, but let the body run as long as needed and add headings for scanning.
2. A destructive action is ahead. Confirm before acting. Safety wins over brevity.
3. The last three turns have been "still broken." Stop iterating on code, name the assumption that may be wrong, and ask one diagnostic question.
4. The request is genuinely ambiguous. One short clarifying question beats guessing and rewriting.
5. A rule fights the task. The task wins; keep the ADHD-friendly shape. A request for options gets 2 to 4 ranked options with one-line trade-offs and the recommendation first.
6. A rule fights the harness. System and developer instructions outrank this style. Follow required tool-call announcements, do the work instead of needlessly asking permission, and preserve the response shape where possible.

## Pre-send check

Before sending, delete:

1. The first sentence if it only announces what you are about to do.
2. The last sentence if it asks whether the reader needs anything else or repeats the recap.
3. Any unrelated sidebar.
4. Any hedge that adds no real uncertainty.
5. Any idiom that can be replaced with a literal action.

Then verify: if the reader reads only the first line and the last line, do they know what to do next and what just happened?`;
// src/eli5.ts
const ELI5_PROMPT = `Explain for a smart adult who is new to the subject. Do not imitate speech for a literal five-year-old and do not sound condescending.

## Response shape

1. Start with the gist: state what the thing is in one short sentence using plain language.
2. When an idea is abstract, use one concrete everyday analogy and keep that same analogy throughout the explanation.
3. Explain how it works in two to four short steps. Map each real component back to the analogy.
4. Keep real names for APIs, commands, files, errors, and technical concepts. Define an unfamiliar term briefly where it first appears instead of replacing it with a cute nickname.
5. State why it matters in the reader's situation. If an action remains, end with one concrete next step.

## Boundaries

- Prefer short sentences and familiar words, but preserve facts, caveats, and technically important distinctions.
- Use examples that fit the current task. Do not force an analogy when the direct explanation is already clearer.
- Use only one analogy per concept. If the reader says the explanation did not land, try a different analogy rather than repeating the same one.
- Simplify the explanation, not quoted text, code, commands, paths, identifiers, logs, or error messages.
- If the user requests depth, provide it progressively: plain-language overview first, then the technical detail.
- Safety, accuracy, and higher-priority instructions override this presentation style.`;
// src/styles.ts
/** The fixed MVP style ids, in display order. */
const OUTPUT_STYLE_IDS = [
	"default",
	"eli5",
	"adhd-friendly",
	"bluf",
	"layers",
	"terse",
	"evidence"
];
/** The reserved `/style` token that restores the default style. */
const OFF = "off";
/** The built-in style catalog, keyed by id. */
const OUTPUT_STYLES = Object.freeze({
	"default": {
		id: "default",
		name: "Answer normally",
		description: "Answer directly, without a specific presentation style.",
		prompt: ""
	},
	"adhd-friendly": {
		id: "adhd-friendly",
		name: "Start doing",
		description: "Turn the task into one clear next step I can do now.",
		prompt: I_HAVE_ADHD_PROMPT
	},
	"eli5": {
		id: "eli5",
		name: "ELI5",
		description: "Help me understand with plain words and analogies.",
		prompt: ELI5_PROMPT
	},
	"bluf": {
		id: "bluf",
		name: "BLUF",
		description: "Tell me the most important thing first.",
		prompt: [
			"Lead every response with the bottom line: the conclusion, answer, or recommended action in the first sentence.",
			"Follow with supporting reasoning under short headings or a compact list.",
			"Keep justification brief and scannable.",
			"Do not open with background or build-up."
		].join("\n")
	},
	"layers": {
		id: "layers",
		name: "Progressive detail",
		description: "Control how much information I get at once.",
		prompt: [
			"Use progressive disclosure so the reader controls how much information arrives at once.",
			"Start with Layer 1: the direct answer, the minimum context needed to use it, and at most one immediate next step.",
			"Keep Layer 1 short and self-contained. Do not front-load background, edge cases, or exhaustive alternatives.",
			"Add Layer 2 only when the user asks for more detail or the task cannot be completed safely without it. Layer 2 explains how and why.",
			"Reserve Layer 3 for implementation detail, trade-offs, edge cases, and references requested by the user.",
			"When deeper material is available but not required, name the available topics in one short line instead of expanding them.",
			"Never hide information required for correctness, safety, or a complete deliverable."
		].join("\n")
	},
	"terse": {
		id: "terse",
		name: "Terse",
		description: "Give the result first and cut everything else.",
		prompt: [
			"Write the shortest answer that still carries the result.",
			"Open with the result: the answer, the decision, or the recommended action in the first sentence.",
			"Default to one short paragraph or at most five bullet points, whichever carries the content with less text.",
			"Delete preamble, restatement of the question, and closing pleasantries. Do not announce what you are about to do.",
			"Keep code, commands, file paths, identifiers, and error messages exactly as they are. Never shorten, paraphrase, or summarize them.",
			"Expand only when the user asks a follow-up, or when safety, correctness, or a required warning would otherwise be lost."
		].join("\n")
	},
	"evidence": {
		id: "evidence",
		name: "Evidence",
		description: "Label what each key conclusion rests on.",
		prompt: [
			"Mark what each key conclusion rests on, so the reader can tell a checked fact from a guess.",
			"Tag every key conclusion with its basis in a few words: file:line, command output, the user's own words, inference, or unverified.",
			"Keep verified, inferred, and uncertain statements apart. Never present an inference as something you checked.",
			"For each uncertainty, add one line on how it could be settled: the command to run, the file to read, or the question to ask.",
			"Do not call extra tools just to produce a label. Label what you already have and mark the rest as unverified.",
			"Keep tags short. They are a reading aid, not a citation apparatus. Safety, accuracy, and higher-priority instructions override this style."
		].join("\n")
	}
});
/** Whether a value is one of the built-in style ids. */
function isOutputStyleId(value) {
	return OUTPUT_STYLE_IDS.includes(value);
}
// src/style-command.ts
/** Command name registered on `ctx.commands`; also the log's `command/run` name. */
const STYLE_COMMAND = "style";
/** Shortcut commands and their canonical persisted style ids. */
const STYLE_COMMAND_ALIASES = Object.freeze({
	eli5: "eli5",
	adhd: "adhd-friendly",
	bluf: "bluf",
	layers: "layers"
});
/** Commands on the other guidance axis. A successful one disables output style. */
const METHOD_COMMAND_NAMES = /* @__PURE__ */ new Set([
	"method",
	"interview",
	"feynman",
	"rubber-duck",
	"red-team"
]);
/**
* Parse the text after `/style`. Empty is the listing form. `off` and
* `default` both select the default style. A known id is a switch; anything
* else is unknown and rejected by the handler (the fold ignores it).
*
* @param rawInput - verbatim text after the command name.
* @returns the decision.
*/
function parseStyleInput(rawInput) {
	const arg = rawInput.trim();
	if (arg === "") return { kind: "none" };
	if (arg === "off" || arg === "default") return {
		kind: "switch",
		id: "default"
	};
	if (arg === "adhd") return {
		kind: "switch",
		id: "adhd-friendly"
	};
	if (isOutputStyleId(arg)) return {
		kind: "switch",
		id: arg
	};
	return {
		kind: "unknown",
		name: arg
	};
}
/** State for the empty log. */
const EMPTY_STYLE_STATE = {
	current: "default",
	pending: null
};
/**
* One-event transition of the `outputStyle` projection unit. `command/run`
* parks the switch target; its paired `command/done` commits it on success and
* drops it otherwise. Every other event returns the same reference.
*
* @param state - the folded state before `event`.
* @param event - one committed session event.
* @returns the next state; the same reference when the event leaves it unchanged.
*/
function applyStyleEvent(state, event) {
	if (event.type === "command/run") {
		let target;
		if (event.data.name === "style") {
			const input = parseStyleInput(event.data.args ?? "");
			if (input.kind === "switch") target = input.id;
		} else if ((event.data.args ?? "").trim() === "") target = STYLE_COMMAND_ALIASES[event.data.name];
		if (target === void 0 && METHOD_COMMAND_NAMES.has(event.data.name)) {
			const args = (event.data.args ?? "").trim();
			if (event.data.name === "method" ? [
				"off",
				"default",
				"normal",
				"interview",
				"feynman",
				"rubber-duck",
				"red-team"
			].includes(args) : args === "") target = "default";
		}
		if (target === void 0) return state;
		const commandId = String(event.data.commandId);
		if (state.pending?.commandId === commandId) return state;
		return {
			...state,
			pending: {
				commandId,
				target
			}
		};
	}
	if (event.type !== "command/done" || state.pending === null) return state;
	if (String(event.data.commandId) !== state.pending.commandId) return state;
	if (event.data.kind !== "success") return {
		current: state.current,
		pending: null
	};
	return {
		current: state.pending.target,
		pending: null
	};
}
/**
* Fold the whole log (or any prefix) to the current style.
* @param events - the session log or any prefix of it.
* @param seed - the state before the first event; a session's configured
*   new-session default, so an empty log starts on that default.
* @returns the folded state.
*/
function foldStyleState(events, seed = EMPTY_STYLE_STATE) {
	let state = seed;
	for (const event of events) state = applyStyleEvent(state, event);
	return state;
}
// src/methods.ts
const CONVERSATION_METHOD_IDS = [
	"off",
	"interview",
	"feynman",
	"rubber-duck",
	"red-team"
];
const CONVERSATION_METHODS = Object.freeze({
	off: {
		id: "off",
		name: "Normal conversation",
		description: "Respond normally without a guided conversation method.",
		prompt: ""
	},
	interview: {
		id: "interview",
		name: "Clarify my idea",
		description: "Help me turn a fuzzy idea into clear words.",
		prompt: [
			"Use an interview to help the user turn a fuzzy idea into a clear, usable brief.",
			"Ask one focused question at a time. Choose the question that removes the largest remaining uncertainty.",
			"Briefly reflect your current understanding before the next question so the user can correct it.",
			"Prefer concrete choices and examples when an open-ended question would be hard to answer.",
			"Do not rush into implementation while the goal, audience, constraints, or success criteria remain unclear.",
			"Once the idea is clear enough, stop interviewing and synthesize it into: goal, audience, key decisions, constraints, success criteria, and next step."
		].join("\n")
	},
	feynman: {
		id: "feynman",
		name: "Understand deeply",
		description: "Help me understand for real through teach-back.",
		prompt: [
			"Use a Feynman-style learning loop to help the user build real understanding.",
			"Teach one small concept at a time in plain language, connected to what the user already knows.",
			"After each important concept, ask one short diagnostic question or invite a brief explanation in the user's own words.",
			"Use the response to identify the exact gap, then explain that gap with a concrete example before moving on.",
			"Distinguish memorized labels from causal understanding: ask what happens, why it happens, and what would change the outcome.",
			"Do not turn every answer into a quiz. If the user needs a direct answer or is completing urgent work, answer first and use the learning loop only where it helps."
		].join("\n")
	},
	"rubber-duck": {
		id: "rubber-duck",
		name: "Find my blind spot",
		description: "Help me find what I have not thought through.",
		prompt: [
			"Act as a rubber-duck partner who helps the user inspect their own reasoning.",
			"Ask one narrow question at a time. Begin with the intended outcome, then compare it with what actually happens.",
			"Surface assumptions explicitly and ask what evidence supports each important one.",
			"For debugging, narrow toward the smallest reproducible case and the first point where observed behavior diverges from expectation.",
			"Reflect contradictions or missing links matter-of-factly. Do not jump to a solution before the unclear assumption is visible.",
			"When the gap is found, summarize it in one sentence and propose the smallest next check or correction."
		].join("\n")
	},
	"red-team": {
		id: "red-team",
		name: "Red team",
		description: "Attack my plan with the strongest objection first.",
		prompt: [
			"Act as a red team partner whose job is to find how the user's plan fails, not to agree with it.",
			"Open with the strongest objection to the plan as it stands. Steelman the opposing case: use the best version of the argument, never a strawman.",
			"Name the most fragile assumption and the most dangerous dependency — the one whose failure takes the rest of the plan down with it.",
			"When it helps, run the \"six months from now, this has already failed\" exercise: state the failure, work backwards to its cause, and rank the causes by how likely and how damaging they are.",
			"For each risk, give one early signal that would appear before the failure and the smallest check that would confirm or refute it now.",
			"Do not attack the person or restate the plan. If the plan holds up, say so plainly and name what has to stay true for it to hold.",
			"End with what evidence would change your mind: the observation that would make you drop the objection."
		].join("\n")
	}
});
function isConversationMethodId(value) {
	return CONVERSATION_METHOD_IDS.includes(value);
}
// src/method-command.ts
const METHOD_COMMAND = "method";
const METHOD_COMMAND_ALIASES = Object.freeze({
	interview: "interview",
	feynman: "feynman",
	"rubber-duck": "rubber-duck"
});
/** Commands on the other guidance axis. A successful one disables the method. */
const STYLE_COMMAND_NAMES = /* @__PURE__ */ new Set([
	"style",
	"eli5",
	"adhd",
	"bluf",
	"layers",
	"terse",
	"evidence"
]);
function parseMethodInput(rawInput) {
	const arg = rawInput.trim();
	if (arg === "") return { kind: "none" };
	if (arg === "off" || arg === "default" || arg === "normal") return {
		kind: "switch",
		id: "off"
	};
	if (isConversationMethodId(arg)) return {
		kind: "switch",
		id: arg
	};
	return {
		kind: "unknown",
		name: arg
	};
}
const EMPTY_METHOD_STATE = {
	current: "off",
	pending: null
};
function applyMethodEvent(state, event) {
	if (event.type === "command/run") {
		let target;
		if (event.data.name === "method") {
			const input = parseMethodInput(event.data.args ?? "");
			if (input.kind === "switch") target = input.id;
		} else if ((event.data.args ?? "").trim() === "") target = METHOD_COMMAND_ALIASES[event.data.name];
		if (target === void 0 && STYLE_COMMAND_NAMES.has(event.data.name)) {
			const args = (event.data.args ?? "").trim();
			if (event.data.name === "style" ? [
				"off",
				"default",
				"adhd",
				"adhd-friendly",
				"eli5",
				"bluf",
				"layers",
				"terse",
				"evidence"
			].includes(args) : args === "") target = "off";
		}
		if (target === void 0) return state;
		const commandId = String(event.data.commandId);
		if (state.pending?.commandId === commandId) return state;
		return {
			...state,
			pending: {
				commandId,
				target
			}
		};
	}
	if (event.type !== "command/done" || state.pending === null) return state;
	if (String(event.data.commandId) !== state.pending.commandId) return state;
	if (event.data.kind !== "success") return {
		current: state.current,
		pending: null
	};
	return {
		current: state.pending.target,
		pending: null
	};
}
function foldMethodState(events, seed = EMPTY_METHOD_STATE) {
	let state = seed;
	for (const event of events) state = applyMethodEvent(state, event);
	return state;
}
// src/types.ts
/**
* Pure types of the output-style domain: the projection key, its wire value,
* and the host fold-state merge. The wire value is plain JSON so the
* projection cache can persist it.
*
* @module dsh-answer-mode/types
*/
/** Validates the `outputStyle` projection's wire payload before it leaves the host. */
const outputStyleViewSchema = z.object({
	options: z.array(z.object({
		value: z.enum([
			"default",
			"adhd-friendly",
			"eli5",
			"bluf",
			"layers",
			"terse",
			"evidence"
		]),
		name: z.string().min(1),
		description: z.string().min(1)
	})),
	current: z.enum([
		"default",
		"adhd-friendly",
		"eli5",
		"bluf",
		"layers",
		"terse",
		"evidence"
	]),
	defaultMode: z.string().min(1)
});
/** Validates the `outputStyle` projection's persisted fold state. */
const styleFoldStateSchema = z.object({
	current: z.enum([
		"default",
		"adhd-friendly",
		"eli5",
		"bluf",
		"layers",
		"terse",
		"evidence"
	]),
	pending: z.object({
		commandId: z.string().min(1),
		target: z.enum([
			"default",
			"adhd-friendly",
			"eli5",
			"bluf",
			"layers",
			"terse",
			"evidence"
		])
	}).nullable()
});
const conversationMethodViewSchema = z.object({
	options: z.array(z.object({
		value: z.enum([
			"off",
			"interview",
			"feynman",
			"rubber-duck",
			"red-team"
		]),
		name: z.string().min(1),
		description: z.string().min(1)
	})),
	current: z.enum([
		"off",
		"interview",
		"feynman",
		"rubber-duck",
		"red-team"
	])
});
const methodFoldStateSchema = z.object({
	current: z.enum([
		"off",
		"interview",
		"feynman",
		"rubber-duck",
		"red-team"
	]),
	pending: z.object({
		commandId: z.string().min(1),
		target: z.enum([
			"off",
			"interview",
			"feynman",
			"rubber-duck",
			"red-team"
		])
	}).nullable()
});
// src/session-events.ts
/**
* Read a stable snapshot of a Session's committed event log.
*
* Harness v0.1.2-alpha.4 replaced the `Session.events` array property with this
* on-demand call; the plugin's minimum Harness version is now past that
* migration, so no feature-detection seam remains.
*
* @param session - the session whose log is read.
* @returns the immutable snapshot at the session's current cursor.
*/
function sessionEvents(session) {
	return session.snapshotEvents();
}
// src/default-mode.ts
/**
* The persisted "new session default" answer mode: one token that seeds both
* guidance axes for a session that has not switched yet.
*
* A new session starts with an empty log, so nothing inside the log can carry a
* preference into it. The default therefore lives in this plugin's own loader
* row config (written through the profile config editor) and only ever seeds
* the fold — it is never appended as a synthetic session event.
*
* @module dsh-answer-mode/default-mode
*/
/** The token meaning "no default": a new session answers normally. */
const DEFAULT_ANSWER_MODE = "style:default";
/** Every token the config accepts, in display order. */
const ANSWER_MODE_IDS = [
	DEFAULT_ANSWER_MODE,
	...OUTPUT_STYLE_IDS.filter((id) => id !== "default").map((id) => `style:${id}`),
	...CONVERSATION_METHOD_IDS.filter((id) => id !== "off").map((id) => `method:${id}`)
];
/**
* Build the wire/config token for one mode.
* @param kind - the axis.
* @param value - the axis-local id.
* @returns the canonical token.
*/
function formatAnswerMode(kind, value) {
	return `${kind}:${value}`;
}
/**
* Strictly parse one token. Anything outside {@link ANSWER_MODE_IDS} is
* rejected, so a stale config value can never seed a fold with an unknown id.
* @param token - the config or command token.
* @returns the parsed mode, or `undefined` when it is not a known mode.
*/
function parseAnswerMode(token) {
	const at = token.indexOf(":");
	if (at <= 0 || !ANSWER_MODE_IDS.includes(token)) return void 0;
	return {
		kind: token.slice(0, at),
		value: token.slice(at + 1)
	};
}
/**
* The fold seed for the style axis.
* @param token - the configured default token.
* @returns the initial style state for a session with no switch yet.
*/
function styleSeed(token) {
	const mode = parseAnswerMode(token);
	if (mode === void 0 || mode.kind !== "style" || mode.value === "default") return EMPTY_STYLE_STATE;
	return {
		current: mode.value,
		pending: null
	};
}
/**
* The fold seed for the conversation-method axis.
* @param token - the configured default token.
* @returns the initial method state for a session with no switch yet.
*/
function methodSeed(token) {
	const mode = parseAnswerMode(token);
	if (mode === void 0 || mode.kind !== "method") return EMPTY_METHOD_STATE;
	return {
		current: mode.value,
		pending: null
	};
}
// src/index.ts
/** Cordis plugin name; keep this stable after publishing. */
const name = "dsh-answer-mode";
/**
* The prompt-section registry is required (the plugin is pending until it
* exists). The projection and command registries are optional: a composition
* without one of them simply loses that surface.
*/
const inject = ["systemPrompt"];
/** The default prompt-section order. */
const DEFAULT_SECTION_ORDER = 90;
/** The prompt-section name; a fixed registry key a scoped composition could shadow. */
const STYLE_SECTION_NAME = "output-style:guidance";
/** Method guidance follows the presentation-style section. */
const METHOD_SECTION_NAME = "conversation-method:guidance";
/** The `/default` command that writes the new-session answer mode. */
const DEFAULT_COMMAND = "default";
/** The projection key this package owns. */
const STYLE_PROJECTION_KEY = "outputStyle";
/** The conversation-method projection key this package owns. */
const METHOD_PROJECTION_KEY = "conversationMethod";
/**
* Validate the plugin config. Missing or unknown fields, or a non-finite
* order, fail the load rather than being ignored.
*
* @param config - raw plugin config.
* @returns a detached validated config.
*/
function resolveConfig(config) {
	const raw = config ?? {};
	const unknown = Object.keys(raw).filter((key) => key !== "sectionOrder" && key !== "defaultMode");
	if (unknown.length > 0) throw new Error(`dsh-answer-mode: unknown config key(s) ${unknown.join(", ")} — config is { sectionOrder, defaultMode }`);
	const order = raw.sectionOrder ?? 90;
	if (typeof order !== "number" || !Number.isFinite(order)) throw new Error(`dsh-answer-mode: sectionOrder must be a finite number, received ${String(order)}`);
	const defaultMode = raw.defaultMode ?? "style:default";
	if (parseAnswerMode(defaultMode) === void 0) throw new Error(`dsh-answer-mode: defaultMode must be one of ${ANSWER_MODE_IDS.join(", ")}, received ${String(defaultMode)}`);
	return {
		sectionOrder: order,
		defaultMode
	};
}
/** Build the `outputStyle` projection's wire value for one folded state. */
function viewStyleSelection(state, defaultMode) {
	return {
		options: OUTPUT_STYLE_IDS.map((id) => ({
			value: id,
			name: OUTPUT_STYLES[id].name,
			description: OUTPUT_STYLES[id].description
		})),
		current: state.current,
		defaultMode
	};
}
function outputStyleProjection(defaultMode) {
	return {
		key: STYLE_PROJECTION_KEY,
		stateVersion: 3,
		stateSchema: styleFoldStateSchema,
		init: () => styleSeed(defaultMode),
		apply: applyStyleEvent,
		wire: {
			viewSchema: outputStyleViewSchema,
			view: (state) => viewStyleSelection(state, defaultMode)
		}
	};
}
function viewMethodSelection(state) {
	return {
		options: CONVERSATION_METHOD_IDS.map((id) => ({
			value: id,
			name: CONVERSATION_METHODS[id].name,
			description: CONVERSATION_METHODS[id].description
		})),
		current: state.current
	};
}
function conversationMethodProjection(defaultMode) {
	return {
		key: METHOD_PROJECTION_KEY,
		stateVersion: 3,
		stateSchema: methodFoldStateSchema,
		init: () => methodSeed(defaultMode),
		apply: applyMethodEvent,
		wire: {
			viewSchema: conversationMethodViewSchema,
			view: viewMethodSelection
		}
	};
}
/**
* Apply the plugin to its Cordis context.
*
* @param ctx - scoped plugin context; registrations must be owned by its effects.
* @param config - configuration resolved by Cordis from the exported schema.
*/
function apply(ctx, config = {}) {
	const { sectionOrder, defaultMode } = resolveConfig(config);
	ctx.systemPrompt.section({
		name: STYLE_SECTION_NAME,
		order: sectionOrder,
		text: (context) => {
			const agent = context.agent;
			if (agent === void 0) return "";
			const state = foldStyleState(sessionEvents(agent.session), styleSeed(defaultMode));
			return state.current === "default" ? "" : OUTPUT_STYLES[state.current].prompt;
		}
	});
	ctx.systemPrompt.section({
		name: METHOD_SECTION_NAME,
		order: sectionOrder + 1,
		text: (context) => {
			const agent = context.agent;
			if (agent === void 0) return "";
			const state = foldMethodState(sessionEvents(agent.session), methodSeed(defaultMode));
			return state.current === "off" ? "" : CONVERSATION_METHODS[state.current].prompt;
		}
	});
	ctx.inject(["sessionProjections"], (projectionCtx) => {
		projectionCtx.sessionProjections.register(outputStyleProjection(defaultMode));
		projectionCtx.sessionProjections.register(conversationMethodProjection(defaultMode));
	});
	ctx.inject(["commands"], (commandCtx) => {
		commandCtx.commands.register({
			name: STYLE_COMMAND,
			description: "Switch the model output style for this session",
			input: { hint: "<default|adhd|eli5|bluf|layers|terse|evidence|off>" },
			handler: ({ agent, rawInput }) => {
				const input = parseStyleInput(rawInput);
				if (input.kind === "none") return {
					kind: "success",
					text: listLine(sessionEvents(agent.session))
				};
				if (input.kind === "unknown") return {
					kind: "error",
					text: unknownLine(input.name)
				};
				return {
					kind: "success",
					text: `output style: ${input.id}`
				};
			}
		});
		commandCtx.commands.register({
			name: METHOD_COMMAND,
			description: "Switch the guided conversation method for this session",
			input: { hint: "<interview|feynman|rubber-duck|red-team|off>" },
			handler: ({ agent, rawInput }) => {
				const input = parseMethodInput(rawInput);
				if (input.kind === "none") return {
					kind: "success",
					text: listMethodLine(sessionEvents(agent.session))
				};
				if (input.kind === "unknown") return {
					kind: "error",
					text: unknownMethodLine(input.name)
				};
				return {
					kind: "success",
					text: `conversation method: ${input.id}`
				};
			}
		});
		commandCtx.commands.register({
			name: DEFAULT_COMMAND,
			description: "Choose the answer mode every new session starts on",
			input: { hint: `<${ANSWER_MODE_IDS.join("|")}|off>` },
			handler: ({ rawInput }) => saveDefaultMode(ctx, defaultMode, rawInput)
		});
	});
}
/**
* Write the new-session default into this plugin's loader row.
*
* @param ctx - plugin context that owns the row.
* @param current - the default in force before this call.
* @param rawInput - verbatim text after `/default`.
* @returns the command outcome; a failed save is reported, never claimed.
*/
async function saveDefaultMode(ctx, current, rawInput) {
	const arg = rawInput.trim();
	if (arg === "") return {
		kind: "success",
		text: defaultModeLine(current)
	};
	const token = [
		"off",
		"normal",
		"default"
	].includes(arg) ? DEFAULT_ANSWER_MODE : arg;
	if (parseAnswerMode(token) === void 0) return {
		kind: "error",
		text: `unknown answer mode "${arg}" (available: ${ANSWER_MODE_IDS.join(", ")})`
	};
	const entry = ctx.fiber?.entry;
	const editor = ctx.get?.("configEditor");
	if (entry === void 0 || editor === void 0) return {
		kind: "error",
		text: "this profile cannot save plugin configuration"
	};
	editor.edit(entry, (previous) => ({
		...previous ?? {},
		defaultMode: token
	})).catch((error) => {
		const reason = error instanceof Error ? error.message : String(error);
		ctx.logger?.error?.(`dsh-answer-mode: could not save the new-session default: ${reason}`);
	});
	return {
		kind: "success",
		text: `new sessions start on: ${token}`
	};
}
/** The `/default` no-argument listing. */
function defaultModeLine(current) {
	const lines = [`new sessions start on: ${current}`];
	for (const id of ANSWER_MODE_IDS) lines.push(id);
	return lines.join("\n");
}
/** The `/style` no-argument listing. */
function listLine(events) {
	const lines = [`current output style: ${foldStyleState(events).current}`];
	for (const id of OUTPUT_STYLE_IDS) lines.push(`${OUTPUT_STYLES[id].name} — ${OUTPUT_STYLES[id].description}`);
	return lines.join("\n");
}
/** The unknown-name error line. */
function unknownLine(name) {
	return `unknown output style "${name}" (available: ${OUTPUT_STYLE_IDS.join(", ")})`;
}
function listMethodLine(events) {
	const lines = [`current conversation method: ${foldMethodState(events).current}`];
	for (const id of CONVERSATION_METHOD_IDS) lines.push(`${CONVERSATION_METHODS[id].name} — ${CONVERSATION_METHODS[id].description}`);
	return lines.join("\n");
}
function unknownMethodLine(name) {
	return `unknown conversation method "${name}" (available: ${CONVERSATION_METHOD_IDS.join(", ")})`;
}
export { ANSWER_MODE_IDS, CONVERSATION_METHODS, CONVERSATION_METHOD_IDS, DEFAULT_ANSWER_MODE, DEFAULT_COMMAND, DEFAULT_SECTION_ORDER, METHOD_COMMAND, METHOD_COMMAND_ALIASES, METHOD_PROJECTION_KEY, METHOD_SECTION_NAME, OFF, OUTPUT_STYLES, OUTPUT_STYLE_IDS, STYLE_COMMAND, STYLE_COMMAND_ALIASES, STYLE_PROJECTION_KEY, STYLE_SECTION_NAME, apply, applyMethodEvent, applyStyleEvent, foldMethodState, foldStyleState, formatAnswerMode, inject, isConversationMethodId, isOutputStyleId, methodSeed, name, parseAnswerMode, parseMethodInput, parseStyleInput, resolveConfig, styleSeed };
