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

import { OUTPUT_STYLE_IDS, type OutputStyleId } from './styles.ts'
import { CONVERSATION_METHOD_IDS, type ConversationMethodId } from './methods.ts'
import { EMPTY_STYLE_STATE, type StyleFoldState } from './style-command.ts'
import { EMPTY_METHOD_STATE, type MethodFoldState } from './method-command.ts'

/** Which guidance axis a default belongs to. */
export type AnswerModeKind = 'style' | 'method'

/** One canonical answer mode. */
export interface AnswerMode {
  /** The axis the mode drives. */
  kind: AnswerModeKind
  /** The axis-local id, exactly as the matching fold names it. */
  value: string
}

/** The token meaning "no default": a new session answers normally. */
export const DEFAULT_ANSWER_MODE = 'style:default'

/** Every token the config accepts, in display order. */
export const ANSWER_MODE_IDS: readonly string[] = [
  DEFAULT_ANSWER_MODE,
  ...OUTPUT_STYLE_IDS.filter(id => id !== 'default').map(id => `style:${id}`),
  ...CONVERSATION_METHOD_IDS.filter(id => id !== 'off').map(id => `method:${id}`),
]

/**
 * Build the wire/config token for one mode.
 * @param kind - the axis.
 * @param value - the axis-local id.
 * @returns the canonical token.
 */
export function formatAnswerMode(kind: AnswerModeKind, value: string): string {
  return `${kind}:${value}`
}

/**
 * Strictly parse one token. Anything outside {@link ANSWER_MODE_IDS} is
 * rejected, so a stale config value can never seed a fold with an unknown id.
 * @param token - the config or command token.
 * @returns the parsed mode, or `undefined` when it is not a known mode.
 */
export function parseAnswerMode(token: string): AnswerMode | undefined {
  const at = token.indexOf(':')
  if (at <= 0 || !ANSWER_MODE_IDS.includes(token)) return undefined
  return { kind: token.slice(0, at) as AnswerModeKind, value: token.slice(at + 1) }
}

/**
 * The fold seed for the style axis.
 * @param token - the configured default token.
 * @returns the initial style state for a session with no switch yet.
 */
export function styleSeed(token: string): StyleFoldState {
  const mode = parseAnswerMode(token)
  if (mode === undefined || mode.kind !== 'style' || mode.value === 'default') return EMPTY_STYLE_STATE
  return { current: mode.value as OutputStyleId, pending: null }
}

/**
 * The fold seed for the conversation-method axis.
 * @param token - the configured default token.
 * @returns the initial method state for a session with no switch yet.
 */
export function methodSeed(token: string): MethodFoldState {
  const mode = parseAnswerMode(token)
  if (mode === undefined || mode.kind !== 'method') return EMPTY_METHOD_STATE
  return { current: mode.value as ConversationMethodId, pending: null }
}
