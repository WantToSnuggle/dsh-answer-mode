/**
 * dsh-answer-mode — Client half (installed package bundle entry).
 *
 * Registers one answer-mode dropdown in the composer's
 * `conversation.input.left` row. Internally it reads the independent style
 * and method projections, while exposing one mutually exclusive choice.
 *
 * This module is the body of the package's `./client` bundle: tsdown bundles
 * it (external `react` — the browser module table supplies it via the
 * injected `require`) into the web boot handoff
 * (`window.__ModuleLoader__.load({id, factory})`).
 *
 * @module dsh-answer-mode/client
 */

import type { ClientCtx } from './services'
import { StyleSelect } from './StyleSelect'
import { DICT_EN, DICT_ZH } from './locales'

const NS = 'dsh-answer-mode'

/** Required services: the slot registry, the command remote, and the locale registry. */
const inject = ['slots', 'remote', 'remote.commands', 'locale']

/**
 * Run slash-command lines in order, stopping at the first failure.
 * @param ctx - client root context.
 * @param sessionId - the session the lines belong to.
 * @param lines - command lines to execute in order.
 * @returns the first failure message, or null when every line succeeded.
 */
async function runLines(ctx: ClientCtx, sessionId: string, lines: readonly string[]): Promise<string | null> {
  for (const line of lines) {
    const result = await ctx.remote.commands.execute(sessionId, line, [])
    if (!result.ok) {
      const code = result.error?.code ?? ''
      const message = result.error?.message ?? 'unknown error'
      return `${message}${code === '' ? '' : ` (${code})`}`
    }
    if (result.value === undefined) return `unknown command: ${line}`
  }
  return null
}

/**
 * Client plugin body: register the locale dictionaries and the selector slot.
 * @param ctx - client root context.
 */
function apply(ctx: ClientCtx): void {
  ctx.effect(() => {
    return ctx.locale.register(NS, { zh: DICT_ZH, en: DICT_EN })
  }, 'dsh-answer-mode: dictionaries')

  ctx.slots.inject('conversation.input.left', () => {
    return ctx.slots.register({
      name: 'conversation.input.left',
      id: 'answer-mode',
      // Sits AFTER dsh-composer-tray's -1000000 seat on purpose: that plugin
      // collects every later entry of this slot into the panel behind its
      // chevron, so the selector lives inside the tray instead of holding its
      // own cell in the tool row. Slot entries are sorted ascending by
      // `order`, so anything above -1000000 is collected. Without the tray
      // installed the entry simply renders inline, so a plain install still
      // shows the selector.
      order: 30,
      locale: NS,
      inject: (sessionId = '') => ({
        chooseValue: async (kind: 'style' | 'method', value: string): Promise<string | null> => {
          // Clear the opposite internal axis explicitly before selecting the
          // target. The host folds also enforce mutual exclusion, but this
          // protects an already-running DSH whose host and refreshed client
          // bundles briefly come from different plugin revisions.
          const lines = kind === 'style'
            ? ['/method off', `/style ${value}`]
            : ['/style default', `/method ${value}`]
          return runLines(ctx, sessionId, lines)
        },
        // Stores the answer mode every new session starts on. The host writes
        // its own loader row through the profile config editor, so the new
        // value survives restarts instead of living in this session's log.
        setDefault: async (id: string): Promise<string | null> =>
          runLines(ctx, sessionId, [`/default ${id}`]),
      }),
    }, (props) => StyleSelect(props as Parameters<typeof StyleSelect>[0]))
  })

}

module.exports = {
  name: NS,
  inject,
  apply,
}
