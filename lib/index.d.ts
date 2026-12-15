import { z } from "zod";
import { Context } from "@deepseek-ai/cordis";
import { SessionEvent } from "@deepseek-ai/dsh-session";
/**
 * Built-in output styles: the fixed MVP catalog. Each style is a system-prompt
 * body that changes how the model presents information — never what it knows
 * or which tools it has.
 *
 * @module dsh-answer-mode/styles
 */
/** A switchable output style. */
interface OutputStyle {
  /** Style id, also the `/style` switch token. */
  id: OutputStyleId;
  /** Human-readable display name (fallback for clients without a locale). */
  name: string;
  /** One sentence on what the style does. */
  description: string;
  /** The model-visible guidance body, or '' for the default (no injection). */
  prompt: string;
}
/** The fixed MVP style ids. */
type OutputStyleId = 'default' | 'adhd-friendly' | 'eli5' | 'bluf' | 'layers' | 'terse' | 'evidence';
/** The fixed MVP style ids, in display order. */
declare const OUTPUT_STYLE_IDS: readonly OutputStyleId[];
/** The reserved `/style` token that restores the default style. */
declare const OFF = "off";
/** The built-in style catalog, keyed by id. */
declare const OUTPUT_STYLES: Readonly<Record<OutputStyleId, OutputStyle>>;
/** Whether a value is one of the built-in style ids. */
declare function isOutputStyleId(value: string): value is OutputStyleId;
/** Command name registered on `ctx.commands`; also the log's `command/run` name. */
declare const STYLE_COMMAND = "style";
/** Shortcut commands and their canonical persisted style ids. */
declare const STYLE_COMMAND_ALIASES: Readonly<{
  eli5: "eli5";
  adhd: "adhd-friendly";
  bluf: "bluf";
  layers: "layers";
}>;
/** One strict parse of a `/style` input line. */
type StyleInput = {
  kind: 'none';
} | {
  kind: 'unknown';
  name: string;
} | {
  kind: 'switch';
  id: OutputStyleId;
};
/**
 * Parse the text after `/style`. Empty is the listing form. `off` and
 * `default` both select the default style. A known id is a switch; anything
 * else is unknown and rejected by the handler (the fold ignores it).
 *
 * @param rawInput - verbatim text after the command name.
 * @returns the decision.
 */
declare function parseStyleInput(rawInput: string): StyleInput;
/** Projection-fold state: the last settled selection plus the in-flight switch. */
interface StyleFoldState {
  /** The last style that settled successfully. */
  current: OutputStyleId;
  /** One `/style` run awaiting its paired `command/done`. */
  pending: {
    commandId: string;
    target: OutputStyleId;
  } | null;
}
/**
 * One-event transition of the `outputStyle` projection unit. `command/run`
 * parks the switch target; its paired `command/done` commits it on success and
 * drops it otherwise. Every other event returns the same reference.
 *
 * @param state - the folded state before `event`.
 * @param event - one committed session event.
 * @returns the next state; the same reference when the event leaves it unchanged.
 */
declare function applyStyleEvent(state: StyleFoldState, event: SessionEvent): StyleFoldState;
/**
 * Fold the whole log (or any prefix) to the current style.
 * @param events - the session log or any prefix of it.
 * @param seed - the state before the first event; a session's configured
 *   new-session default, so an empty log starts on that default.
 * @returns the folded state.
 */
declare function foldStyleState(events: readonly SessionEvent[], seed?: StyleFoldState): StyleFoldState;
/** Session-scoped conversation methods that shape turn-taking, not presentation. */
interface ConversationMethod {
  id: ConversationMethodId;
  name: string;
  description: string;
  prompt: string;
}
type ConversationMethodId = 'off' | 'interview' | 'feynman' | 'rubber-duck' | 'red-team';
declare const CONVERSATION_METHOD_IDS: readonly ConversationMethodId[];
declare const CONVERSATION_METHODS: Readonly<Record<ConversationMethodId, ConversationMethod>>;
declare function isConversationMethodId(value: string): value is ConversationMethodId;
declare const METHOD_COMMAND = "method";
declare const METHOD_COMMAND_ALIASES: Readonly<{
  interview: "interview";
  feynman: "feynman";
  'rubber-duck': "rubber-duck";
}>;
type MethodInput = {
  kind: 'none';
} | {
  kind: 'unknown';
  name: string;
} | {
  kind: 'switch';
  id: ConversationMethodId;
};
declare function parseMethodInput(rawInput: string): MethodInput;
interface MethodFoldState {
  current: ConversationMethodId;
  pending: {
    commandId: string;
    target: ConversationMethodId;
  } | null;
}
declare function applyMethodEvent(state: MethodFoldState, event: SessionEvent): MethodFoldState;
declare function foldMethodState(events: readonly SessionEvent[], seed?: MethodFoldState): MethodFoldState;
/** Which guidance axis a default belongs to. */
type AnswerModeKind = 'style' | 'method';
/** One canonical answer mode. */
interface AnswerMode {
  /** The axis the mode drives. */
  kind: AnswerModeKind;
  /** The axis-local id, exactly as the matching fold names it. */
  value: string;
}
/** The token meaning "no default": a new session answers normally. */
declare const DEFAULT_ANSWER_MODE = "style:default";
/** Every token the config accepts, in display order. */
declare const ANSWER_MODE_IDS: readonly string[];
/**
 * Build the wire/config token for one mode.
 * @param kind - the axis.
 * @param value - the axis-local id.
 * @returns the canonical token.
 */
declare function formatAnswerMode(kind: AnswerModeKind, value: string): string;
/**
 * Strictly parse one token. Anything outside {@link ANSWER_MODE_IDS} is
 * rejected, so a stale config value can never seed a fold with an unknown id.
 * @param token - the config or command token.
 * @returns the parsed mode, or `undefined` when it is not a known mode.
 */
declare function parseAnswerMode(token: string): AnswerMode | undefined;
/**
 * The fold seed for the style axis.
 * @param token - the configured default token.
 * @returns the initial style state for a session with no switch yet.
 */
declare function styleSeed(token: string): StyleFoldState;
/**
 * The fold seed for the conversation-method axis.
 * @param token - the configured default token.
 * @returns the initial method state for a session with no switch yet.
 */
declare function methodSeed(token: string): MethodFoldState;
/** One option a client renders in the style picker. */
interface StyleOption {
  /** Switch token accepted by `/style`. */
  value: OutputStyleId;
  /** Human-readable display name. */
  name: string;
  /** One user-facing sentence on what the style does. */
  description: string;
}
/** Whole wire value of the `outputStyle` session projection. */
interface OutputStyleView {
  /** Every switchable style, in display order. */
  options: StyleOption[];
  /** The style in force, including the default when none was selected. */
  current: OutputStyleId;
  /** The configured answer mode every new session starts on, as `kind:value`. */
  defaultMode: string;
}
/** Validates the `outputStyle` projection's wire payload before it leaves the host. */
declare const outputStyleViewSchema: z.ZodObject<{
  options: z.ZodArray<z.ZodObject<{
    value: z.ZodEnum<{
      default: "default";
      "adhd-friendly": "adhd-friendly";
      eli5: "eli5";
      bluf: "bluf";
      layers: "layers";
      terse: "terse";
      evidence: "evidence";
    }>;
    name: z.ZodString;
    description: z.ZodString;
  }, z.core.$strip>>;
  current: z.ZodEnum<{
    default: "default";
    "adhd-friendly": "adhd-friendly";
    eli5: "eli5";
    bluf: "bluf";
    layers: "layers";
    terse: "terse";
    evidence: "evidence";
  }>;
  defaultMode: z.ZodString;
}, z.core.$strip>;
/** Validates the `outputStyle` projection's persisted fold state. */
declare const styleFoldStateSchema: z.ZodObject<{
  current: z.ZodEnum<{
    default: "default";
    "adhd-friendly": "adhd-friendly";
    eli5: "eli5";
    bluf: "bluf";
    layers: "layers";
    terse: "terse";
    evidence: "evidence";
  }>;
  pending: z.ZodNullable<z.ZodObject<{
    commandId: z.ZodString;
    target: z.ZodEnum<{
      default: "default";
      "adhd-friendly": "adhd-friendly";
      eli5: "eli5";
      bluf: "bluf";
      layers: "layers";
      terse: "terse";
      evidence: "evidence";
    }>;
  }, z.core.$strip>>;
}, z.core.$strip>;
interface ConversationMethodOption {
  value: ConversationMethodId;
  name: string;
  description: string;
}
interface ConversationMethodView {
  options: ConversationMethodOption[];
  current: ConversationMethodId;
}
declare const conversationMethodViewSchema: z.ZodObject<{
  options: z.ZodArray<z.ZodObject<{
    value: z.ZodEnum<{
      off: "off";
      interview: "interview";
      feynman: "feynman";
      "rubber-duck": "rubber-duck";
      "red-team": "red-team";
    }>;
    name: z.ZodString;
    description: z.ZodString;
  }, z.core.$strip>>;
  current: z.ZodEnum<{
    off: "off";
    interview: "interview";
    feynman: "feynman";
    "rubber-duck": "rubber-duck";
    "red-team": "red-team";
  }>;
}, z.core.$strip>;
declare const methodFoldStateSchema: z.ZodObject<{
  current: z.ZodEnum<{
    off: "off";
    interview: "interview";
    feynman: "feynman";
    "rubber-duck": "rubber-duck";
    "red-team": "red-team";
  }>;
  pending: z.ZodNullable<z.ZodObject<{
    commandId: z.ZodString;
    target: z.ZodEnum<{
      off: "off";
      interview: "interview";
      feynman: "feynman";
      "rubber-duck": "rubber-duck";
      "red-team": "red-team";
    }>;
  }, z.core.$strip>>;
}, z.core.$strip>;
declare module '@deepseek-ai/dsh-session-projection/types' {
  interface SessionProjectionMap {
    /** Output style folded from the `/style` command lifecycle. */
    outputStyle: OutputStyleView;
    /** Conversation method folded independently from output style. */
    conversationMethod: ConversationMethodView;
  }
  interface SessionProjectionStateMap {
    /** Host fold state for {@link SessionProjectionMap.outputStyle}. */
    outputStyle: StyleFoldState;
    /** Host fold state for {@link SessionProjectionMap.conversationMethod}. */
    conversationMethod: MethodFoldState;
  }
}
/** Cordis plugin name; keep this stable after publishing. */
declare const name = "dsh-answer-mode";
/**
 * The prompt-section registry is required (the plugin is pending until it
 * exists). The projection and command registries are optional: a composition
 * without one of them simply loses that surface.
 */
declare const inject: string[];
/** Config: deployment-owned section order and the new-session default. Unknown keys fail the load. */
interface Config {
  /** Prompt-section order (default 90: after the persona, before tool guidance at 100–199). */
  sectionOrder?: number;
  /** Answer mode every new session starts on, as `kind:value` (default `style:default`). */
  defaultMode?: string;
}
/** The default prompt-section order. */
declare const DEFAULT_SECTION_ORDER = 90;
/** The prompt-section name; a fixed registry key a scoped composition could shadow. */
declare const STYLE_SECTION_NAME = "output-style:guidance";
/** Method guidance follows the presentation-style section. */
declare const METHOD_SECTION_NAME = "conversation-method:guidance";
/** The `/default` command that writes the new-session answer mode. */
declare const DEFAULT_COMMAND = "default";
/** The projection key this package owns. */
declare const STYLE_PROJECTION_KEY = "outputStyle";
/** The conversation-method projection key this package owns. */
declare const METHOD_PROJECTION_KEY = "conversationMethod";
/**
 * Validate the plugin config. Missing or unknown fields, or a non-finite
 * order, fail the load rather than being ignored.
 *
 * @param config - raw plugin config.
 * @returns a detached validated config.
 */
declare function resolveConfig(config: Config): {
  sectionOrder: number;
  defaultMode: string;
};
/**
 * Apply the plugin to its Cordis context.
 *
 * @param ctx - scoped plugin context; registrations must be owned by its effects.
 * @param config - configuration resolved by Cordis from the exported schema.
 */
declare function apply(ctx: Context, config?: Config): void;
export { ANSWER_MODE_IDS, type AnswerMode, type AnswerModeKind, CONVERSATION_METHODS, CONVERSATION_METHOD_IDS, Config, type ConversationMethod, type ConversationMethodId, type ConversationMethodOption, type ConversationMethodView, DEFAULT_ANSWER_MODE, DEFAULT_COMMAND, DEFAULT_SECTION_ORDER, METHOD_COMMAND, METHOD_COMMAND_ALIASES, METHOD_PROJECTION_KEY, METHOD_SECTION_NAME, type MethodFoldState, type MethodInput, OFF, OUTPUT_STYLES, OUTPUT_STYLE_IDS, type OutputStyle, type OutputStyleId, type OutputStyleView, STYLE_COMMAND, STYLE_COMMAND_ALIASES, STYLE_PROJECTION_KEY, STYLE_SECTION_NAME, type StyleFoldState, type StyleInput, type StyleOption, apply, applyMethodEvent, applyStyleEvent, type conversationMethodViewSchema, foldMethodState, foldStyleState, formatAnswerMode, inject, isConversationMethodId, isOutputStyleId, type methodFoldStateSchema, methodSeed, name, type outputStyleViewSchema, parseAnswerMode, parseMethodInput, parseStyleInput, resolveConfig, type styleFoldStateSchema, styleSeed };