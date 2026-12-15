/**
 * dsh-answer-mode — Host half (installed package entry).
 *
 * A plain Cordis plugin module (ESM) loaded by the harness as the
 * `dsh-answer-mode` loader row. It registers:
 *
 * - model-visible sections for output style and conversation method;
 * - durable session projections folded from command lifecycle events;
 * - canonical commands plus user-facing shortcut commands.
 *
 * Both internal axes read their matching pure fold of `command/run` +
 * `command/done`. A successful switch on either axis clears the other, so the
 * single client selector and model-visible text agree after resume and fork.
 *
 * @module dsh-answer-mode
 */

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent'
import type { AssembleContext } from '@deepseek-ai/dsh-system-prompt'
import type { ProjectionDefinition } from '@deepseek-ai/dsh-session-projection'
import { OUTPUT_STYLES, OUTPUT_STYLE_IDS } from './styles.ts'
import {
  applyStyleEvent,
  foldStyleState,
  parseStyleInput,
  STYLE_COMMAND,
  type StyleFoldState,
} from './style-command.ts'
import { CONVERSATION_METHODS, CONVERSATION_METHOD_IDS } from './methods.ts'
import {
  applyMethodEvent,
  foldMethodState,
  METHOD_COMMAND,
  parseMethodInput,
  type MethodFoldState,
} from './method-command.ts'
import {
  conversationMethodViewSchema,
  methodFoldStateSchema,
  outputStyleViewSchema,
  styleFoldStateSchema,
  type ConversationMethodView,
  type OutputStyleView,
} from './types.ts'
import { sessionEvents } from './session-events.ts'
import {
  ANSWER_MODE_IDS,
  DEFAULT_ANSWER_MODE,
  parseAnswerMode,
  methodSeed,
  styleSeed,
} from './default-mode.ts'

/** Cordis plugin name; keep this stable after publishing. */
export const name = 'dsh-answer-mode'

/**
 * The prompt-section registry is required (the plugin is pending until it
 * exists). The projection and command registries are optional: a composition
 * without one of them simply loses that surface.
 */
export const inject = ['systemPrompt']

export {
  parseStyleInput,
  applyStyleEvent,
  foldStyleState,
  STYLE_COMMAND,
  STYLE_COMMAND_ALIASES,
} from './style-command.ts'
export type { StyleFoldState, StyleInput } from './style-command.ts'
export { OUTPUT_STYLES, OUTPUT_STYLE_IDS, OFF, isOutputStyleId } from './styles.ts'
export type { OutputStyle, OutputStyleId } from './styles.ts'
export {
  parseMethodInput,
  applyMethodEvent,
  foldMethodState,
  METHOD_COMMAND,
  METHOD_COMMAND_ALIASES,
} from './method-command.ts'
export type { MethodFoldState, MethodInput } from './method-command.ts'
export { CONVERSATION_METHODS, CONVERSATION_METHOD_IDS, isConversationMethodId } from './methods.ts'
export type { ConversationMethod, ConversationMethodId } from './methods.ts'
export {
  ANSWER_MODE_IDS,
  DEFAULT_ANSWER_MODE,
  formatAnswerMode,
  parseAnswerMode,
  styleSeed,
  methodSeed,
} from './default-mode.ts'
export type { AnswerMode, AnswerModeKind } from './default-mode.ts'
export type * from './types.ts'

/** Config: deployment-owned section order and the new-session default. Unknown keys fail the load. */
export interface Config {
  /** Prompt-section order (default 90: after the persona, before tool guidance at 100–199). */
  sectionOrder?: number
  /** Answer mode every new session starts on, as `kind:value` (default `style:default`). */
  defaultMode?: string
}

/** The default prompt-section order. */
export const DEFAULT_SECTION_ORDER = 90

/** The prompt-section name; a fixed registry key a scoped composition could shadow. */
export const STYLE_SECTION_NAME = 'output-style:guidance'

/** Method guidance follows the presentation-style section. */
export const METHOD_SECTION_NAME = 'conversation-method:guidance'

/** The `/default` command that writes the new-session answer mode. */
export const DEFAULT_COMMAND = 'default'

/** The projection key this package owns. */
export const STYLE_PROJECTION_KEY = 'outputStyle'

/** The conversation-method projection key this package owns. */
export const METHOD_PROJECTION_KEY = 'conversationMethod'

/**
 * Validate the plugin config. Missing or unknown fields, or a non-finite
 * order, fail the load rather than being ignored.
 *
 * @param config - raw plugin config.
 * @returns a detached validated config.
 */
export function resolveConfig(config: Config): { sectionOrder: number; defaultMode: string } {
  const raw = (config ?? {}) as Partial<Config>
  const unknown = Object.keys(raw).filter(key => key !== 'sectionOrder' && key !== 'defaultMode')
  if (unknown.length > 0) {
    throw new Error(
      `dsh-answer-mode: unknown config key(s) ${unknown.join(', ')} — config is { sectionOrder, defaultMode }`,
    )
  }
  const order = raw.sectionOrder ?? DEFAULT_SECTION_ORDER
  if (typeof order !== 'number' || !Number.isFinite(order)) {
    throw new Error(`dsh-answer-mode: sectionOrder must be a finite number, received ${String(order)}`)
  }
  const defaultMode = raw.defaultMode ?? DEFAULT_ANSWER_MODE
  if (parseAnswerMode(defaultMode) === undefined) {
    throw new Error(
      `dsh-answer-mode: defaultMode must be one of ${ANSWER_MODE_IDS.join(', ')}, received ${String(defaultMode)}`,
    )
  }
  return { sectionOrder: order, defaultMode }
}

/** Build the `outputStyle` projection's wire value for one folded state. */
function viewStyleSelection(state: StyleFoldState, defaultMode: string): OutputStyleView {
  return {
    options: OUTPUT_STYLE_IDS.map(id => ({
      value: id,
      name: OUTPUT_STYLES[id].name,
      description: OUTPUT_STYLES[id].description,
    })),
    current: state.current,
    defaultMode,
  }
}

/**
 * The `outputStyle` projection unit for one configured default. A session with
 * no switch yet starts on the default instead of the built-in one; the wire
 * value also carries the default so the selector can mark it.
 */
type StyleProjection = Omit<ProjectionDefinition<'outputStyle', StyleFoldState>, 'wire'> & {
  wire: NonNullable<ProjectionDefinition<'outputStyle', StyleFoldState>['wire']>
}

type MethodProjection = Omit<ProjectionDefinition<'conversationMethod', MethodFoldState>, 'wire'> & {
  wire: NonNullable<ProjectionDefinition<'conversationMethod', MethodFoldState>['wire']>
}

function outputStyleProjection(defaultMode: string): StyleProjection {
  return {
    key: STYLE_PROJECTION_KEY,
    // v3: init now depends on config, so a v2 cache row may hold a stale seed.
    stateVersion: 3,
    stateSchema: styleFoldStateSchema,
    init: () => styleSeed(defaultMode),
    apply: applyStyleEvent,
    wire: {
      viewSchema: outputStyleViewSchema,
      view: (state: StyleFoldState) => viewStyleSelection(state, defaultMode),
    },
  }
}

function viewMethodSelection(state: MethodFoldState): ConversationMethodView {
  return {
    options: CONVERSATION_METHOD_IDS.map(id => ({
      value: id,
      name: CONVERSATION_METHODS[id].name,
      description: CONVERSATION_METHODS[id].description,
    })),
    current: state.current,
  }
}

function conversationMethodProjection(defaultMode: string): MethodProjection {
  return {
    key: METHOD_PROJECTION_KEY,
    // v3: init now depends on config; both axes stay on one cache generation.
    stateVersion: 3,
    stateSchema: methodFoldStateSchema,
    init: () => methodSeed(defaultMode),
    apply: applyMethodEvent,
    wire: {
      viewSchema: conversationMethodViewSchema,
      view: viewMethodSelection,
    },
  }
}

/**
 * Apply the plugin to its Cordis context.
 *
 * @param ctx - scoped plugin context; registrations must be owned by its effects.
 * @param config - configuration resolved by Cordis from the exported schema.
 */
export function apply(ctx: Context, config: Config = {}): void {
  const { sectionOrder, defaultMode } = resolveConfig(config)

  // Model-visible guidance: the active style's body, or '' for the default.
  // Folding the session log directly keeps this section independent of the
  // projection registry (which may be absent in headless compositions). The
  // fold starts on the configured new-session default, so a session that never
  // switched still gets its guidance without any synthetic log event.
  ctx.systemPrompt.section({
    name: STYLE_SECTION_NAME,
    order: sectionOrder,
    text: (context: AssembleContext): string => {
      const agent = context.agent
      if (agent === undefined) return ''
      const state = foldStyleState(sessionEvents(agent.session), styleSeed(defaultMode))
      return state.current === 'default' ? '' : OUTPUT_STYLES[state.current].prompt
    },
  })

  ctx.systemPrompt.section({
    name: METHOD_SECTION_NAME,
    order: sectionOrder + 1,
    text: (context: AssembleContext): string => {
      const agent = context.agent
      if (agent === undefined) return ''
      const state = foldMethodState(sessionEvents(agent.session), methodSeed(defaultMode))
      return state.current === 'off' ? '' : CONVERSATION_METHODS[state.current].prompt
    },
  })

  // Client-visible projection over the same fold.
  ctx.inject(['sessionProjections'], (projectionCtx) => {
    projectionCtx.sessionProjections.register(outputStyleProjection(defaultMode))
    projectionCtx.sessionProjections.register(conversationMethodProjection(defaultMode))
  })

  // The /style command: the one write path a web client uses. The registry
  // logs `command/run` with the verbatim input, so every switch is
  // reconstructable from the session log. The handler only validates and
  // reports — the projection commits from the logged lifecycle.
  ctx.inject(['commands'], (commandCtx) => {
    commandCtx.commands.register({
      name: STYLE_COMMAND,
      description: 'Switch the model output style for this session',
      input: { hint: '<default|adhd|eli5|bluf|layers|terse|evidence|off>' },
      handler: ({ agent, rawInput }) => {
        const input = parseStyleInput(rawInput)
        if (input.kind === 'none') return { kind: 'success', text: listLine(sessionEvents(agent.session)) }
        if (input.kind === 'unknown') return { kind: 'error', text: unknownLine(input.name) }
        return { kind: 'success', text: `output style: ${input.id}` }
      },
    })

    commandCtx.commands.register({
      name: METHOD_COMMAND,
      description: 'Switch the guided conversation method for this session',
      input: { hint: '<interview|feynman|rubber-duck|red-team|off>' },
      handler: ({ agent, rawInput }) => {
        const input = parseMethodInput(rawInput)
        if (input.kind === 'none') return { kind: 'success', text: listMethodLine(sessionEvents(agent.session)) }
        if (input.kind === 'unknown') return { kind: 'error', text: unknownMethodLine(input.name) }
        return { kind: 'success', text: `conversation method: ${input.id}` }
      },
    })

    // The new-session default lives in this plugin's own loader row, so the
    // command writes it through the profile config editor rather than the log.
    commandCtx.commands.register({
      name: DEFAULT_COMMAND,
      description: 'Choose the answer mode every new session starts on',
      input: { hint: `<${ANSWER_MODE_IDS.join('|')}|off>` },
      handler: ({ rawInput }) => saveDefaultMode(ctx, defaultMode, rawInput),
    })
  })
}

/**
 * Write the new-session default into this plugin's loader row.
 *
 * @param ctx - plugin context that owns the row.
 * @param current - the default in force before this call.
 * @param rawInput - verbatim text after `/default`.
 * @returns the command outcome; a failed save is reported, never claimed.
 */
async function saveDefaultMode(
  ctx: Context,
  current: string,
  rawInput: string,
): Promise<{ kind: 'success' | 'error'; text: string }> {
  const arg = rawInput.trim()
  if (arg === '') return { kind: 'success', text: defaultModeLine(current) }
  const token = ['off', 'normal', 'default'].includes(arg) ? DEFAULT_ANSWER_MODE : arg
  const mode = parseAnswerMode(token)
  if (mode === undefined) {
    return { kind: 'error', text: `unknown answer mode "${arg}" (available: ${ANSWER_MODE_IDS.join(', ')})` }
  }
  // The loader row this fiber was started from; the config editor needs it
  // to write back into the profile's patch layer.
  const entry = (ctx.fiber as unknown as { entry?: unknown } | undefined)?.entry
  const editor = ctx.get?.('configEditor') as
    | { edit(entry: unknown, change: (current: unknown) => unknown): Promise<unknown> }
    | undefined
  if (entry === undefined || editor === undefined) {
    return { kind: 'error', text: 'this profile cannot save plugin configuration' }
  }
  // Saving a plain config field restarts this plugin's row, which would tear
  // down the handler before its reply reaches the client. Hand the write to
  // the next tick and report the outcome through the logger instead.
  void editor.edit(entry, (previous) => ({
    ...((previous ?? {}) as Record<string, unknown>),
    defaultMode: token,
  })).catch((error: unknown) => {
    const reason = error instanceof Error ? error.message : String(error)
    ctx.logger?.error?.(`dsh-answer-mode: could not save the new-session default: ${reason}`)
  })
  return { kind: 'success', text: `new sessions start on: ${token}` }
}

/** The `/default` no-argument listing. */
function defaultModeLine(current: string): string {
  const lines = [`new sessions start on: ${current}`]
  for (const id of ANSWER_MODE_IDS) lines.push(id)
  return lines.join('\n')
}

/** The `/style` no-argument listing. */
function listLine(events: Parameters<typeof foldStyleState>[0]): string {
  const current = foldStyleState(events).current
  const lines = [`current output style: ${current}`]
  for (const id of OUTPUT_STYLE_IDS) {
    lines.push(`${OUTPUT_STYLES[id].name} — ${OUTPUT_STYLES[id].description}`)
  }
  return lines.join('\n')
}

/** The unknown-name error line. */
function unknownLine(name: string): string {
  const available = OUTPUT_STYLE_IDS.join(', ')
  return `unknown output style "${name}" (available: ${available})`
}

function listMethodLine(events: Parameters<typeof foldMethodState>[0]): string {
  const current = foldMethodState(events).current
  const lines = [`current conversation method: ${current}`]
  for (const id of CONVERSATION_METHOD_IDS) {
    lines.push(`${CONVERSATION_METHODS[id].name} — ${CONVERSATION_METHODS[id].description}`)
  }
  return lines.join('\n')
}

function unknownMethodLine(name: string): string {
  const available = CONVERSATION_METHOD_IDS.join(', ')
  return `unknown conversation method "${name}" (available: ${available})`
}
