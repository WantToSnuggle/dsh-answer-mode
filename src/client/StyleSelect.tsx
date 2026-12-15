/** One single-select answer-mode control backed by the two durable projections. */

import type { ReactNode } from 'react'
import clsx from 'clsx'
import {
  IconChevronDownOutlineRegular,
  IconCompactOutlineRegular,
  IconDislikeOutlineRegular,
  IconFlatListOutlineRegular,
  IconInspectOutlineRegular,
  IconLayersOutlineRegular,
  IconLightOutlineRegular,
  IconListPenOutlineRegular,
  IconPlayOutlineRegular,
  IconQuestionOutlineRegular,
  IconRightUpOutlineRegular,
  IconThinkOutlineRegular,
  IconUsersOutlineRegular,
  Menu,
  Tooltip,
  type MenuEntry,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { h, React } from './react'
import css from './StyleSelect.module.css'

interface ProjectionView {
  options: { value: string; name: string; description: string }[]
  current: string
  /** The configured new-session default, as `kind:value`; absent on older hosts. */
  defaultMode?: string
}

type ModeKind = 'style' | 'method'

/** The footer row that stores the current choice as the new-session default. */
const SET_DEFAULT_ID = '__set-default__'

interface AnswerModeOption {
  id: string
  kind: ModeKind
  value: string
  name: string
  description: string
}

/** 图标组件只读 size，正好是行内图标需要的形状。 */
type ModeIcon = (props: { size?: number }) => ReactNode

/** Tooltip 只接受它自己能注入锚点 props 的元素；行内容本就带这些处理器。 */
type TooltipAnchor = Parameters<typeof Tooltip>[0]['children']

/**
 * 每个回答方式一个语义图标。单行布局没有常驻描述，图标是扫读时唯一的区分线索，
 * 所以每一项都要有，不能只按「表达方式 / 思考引导」两类共用。
 */
const MODE_ICONS: Record<string, ModeIcon> = {
  'style:default': IconFlatListOutlineRegular,
  'style:eli5': IconQuestionOutlineRegular,
  'style:adhd-friendly': IconPlayOutlineRegular,
  'style:bluf': IconRightUpOutlineRegular,
  'style:layers': IconLayersOutlineRegular,
  'style:terse': IconCompactOutlineRegular,
  'style:evidence': IconInspectOutlineRegular,
  'method:interview': IconUsersOutlineRegular,
  'method:feynman': IconListPenOutlineRegular,
  'method:rubber-duck': IconLightOutlineRegular,
  'method:red-team': IconDislikeOutlineRegular,
}

export interface StyleSelectProps {
  sessionId?: string
  useProjection?: <K extends string>(key: K) => unknown
  t?: (key: string, params?: Record<string, string | number>) => string
  chooseValue?: (kind: ModeKind, value: string) => Promise<string | null>
  setDefault?: (id: string) => Promise<string | null>
}

function localized(
  t: StyleSelectProps['t'],
  kind: ModeKind,
  option: { value: string; name: string; description: string },
): { name: string; description: string } {
  const prefix = kind === 'style' ? 'style' : 'method'
  const nameKey = `${prefix}.${option.value}`
  const descriptionKey = `${nameKey}.description`
  const name = t?.(nameKey)
  const description = t?.(descriptionKey)
  return {
    name: name === undefined || name === nameKey ? option.name : name,
    description: description === undefined || description === descriptionKey ? option.description : description,
  }
}

/** Merge the internal axes into the one public choice order: styles, then methods. */
function answerModeOptions(
  styleView: ProjectionView | undefined,
  methodView: ProjectionView | undefined,
  t: StyleSelectProps['t'],
): AnswerModeOption[] {
  const styles = new Map((styleView?.options ?? []).map(option => [option.value, option]))
  const methods = new Map((methodView?.options ?? []).map(option => [option.value, option]))
  const order: readonly [ModeKind, string][] = [
    ['style', 'default'],
    ['style', 'eli5'],
    ['style', 'adhd-friendly'],
    ['style', 'bluf'],
    ['style', 'layers'],
    ['style', 'terse'],
    ['style', 'evidence'],
    ['method', 'interview'],
    ['method', 'feynman'],
    ['method', 'rubber-duck'],
    ['method', 'red-team'],
  ]
  return order.flatMap(([kind, value]) => {
    const option = (kind === 'style' ? styles : methods).get(value)
    if (option === undefined) return []
    const copy = localized(t, kind, option)
    return [{ id: `${kind}:${value}`, kind, value, ...copy }]
  })
}

export function StyleSelect(props: StyleSelectProps): ReactNode {
  const { sessionId, useProjection, t, chooseValue, setDefault } = props
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const aliveRef = React.useRef(true)

  React.useEffect(() => {
    aliveRef.current = true
    return () => { aliveRef.current = false }
  }, [])

  const styleView = useProjection?.('outputStyle') as ProjectionView | undefined
  const methodView = useProjection?.('conversationMethod') as ProjectionView | undefined
  const options = answerModeOptions(styleView, methodView, t)
  const currentId = methodView?.current !== undefined && methodView.current !== 'off'
    ? `method:${methodView.current}`
    : `style:${styleView?.current ?? 'default'}`
  const current = options.find(option => option.id === currentId) ?? options[0]
  const currentLabel = current?.name ?? t?.('style.default') ?? 'Default'
  // The default is published on the style view; older hosts omit it.
  const defaultId = styleView?.defaultMode ?? 'style:default'

  if (sessionId === undefined || chooseValue === undefined) return null

  const badgeLabel = t?.('default.badge') ?? 'Default'
  const itemOf = (option: AnswerModeOption): MenuEntry => {
    const Icon = MODE_ICONS[option.id]
    // 单行只留名字：描述收进悬停气泡，十一项才排得进一屏。
    const row = h('span', { className: clsx(css.option, option.id === currentId && css.optionCurrent) },
      h('span', { className: css.optionName }, option.name),
      // The row a brand-new session starts on carries a quiet badge, so the
      // default is visible without opening another surface.
      option.id === defaultId && h('span', { className: css.optionBadge }, badgeLabel),
    )
    return {
      id: option.id,
      icon: Icon === undefined ? undefined : h(Icon, { size: 14 }),
      // portal: 菜单本身也 portal 到 body（z-index 1100），气泡留在菜单卡片里
      // 会被卡片裁掉，只能一起挂到 body 上。
      label: option.description === ''
        ? row
        : h(Tooltip, {
          label: option.description,
          side: 'right',
          delayMs: 350,
          maxWidth: 260,
          portal: true,
          children: row as TooltipAnchor,
        }),
    }
  }
  // 「正常回答」是表达方式之一，放进同一组，不再单独占一行加一条分隔线。
  const styleOptions = options.filter(option => option.kind === 'style')
  const methodOptions = options.filter(option => option.kind === 'method')
  const items: readonly MenuEntry[] = [
    { type: 'label', id: 'label-style', text: t?.('group.style') ?? 'Presentation' },
    ...styleOptions.map(itemOf),
    { type: 'separator', id: 'separator-method' },
    { type: 'label', id: 'label-method', text: t?.('group.method') ?? 'Thinking guidance' },
    ...methodOptions.map(itemOf),
  ]

  // Pinned below the scrolling rows: one action that makes the current choice
  // the answer mode every new session starts on. The label names the target so
  // the row says what it will do before it is clicked.
  const setDefaultLabel = (t?.('default.set', { mode: currentLabel }) ?? `Use “${currentLabel}” for new sessions`)
  const footer: readonly MenuEntry[] = setDefault === undefined ? [] : [{
    id: SET_DEFAULT_ID,
    disabled: busy || defaultId === currentId,
    // 独占一行，不复用 .option 的两列布局：那条 42% 的宽度上限是给
    // 「名字 + 描述」并排的行用的，套在这里会把整句动作文案截断。
    label: h('span', { className: css.footerAction }, setDefaultLabel),
  }]

  const select = (id: string): void => {
    setOpen(false)
    if (id === SET_DEFAULT_ID) {
      if (setDefault === undefined) return
      setBusy(true)
      setError(null)
      setDefault(currentId).then((failure) => {
        if (!aliveRef.current) return
        setBusy(false)
        setError(failure)
      }, (reason: unknown) => {
        if (!aliveRef.current) return
        setBusy(false)
        setError(reason instanceof Error ? reason.message : String(reason))
      })
      return
    }
    if (id === currentId) return
    const option = options.find(candidate => candidate.id === id)
    if (option === undefined) return
    setBusy(true)
    setError(null)
    chooseValue(option.kind, option.value).then((failure) => {
      if (!aliveRef.current) return
      setBusy(false)
      setError(failure)
    }, (reason: unknown) => {
      if (!aliveRef.current) return
      setBusy(false)
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }

  return h(Menu, {
    open,
    items,
    selectedId: currentId,
    side: 'top',
    // 行高收一档：十一项菜单，标准行高会把它拉到贴近屏幕高度。
    dense: true,
    // The menu floats out of the composer card. Portal it to the document body
    // so it keeps its own stacking and geometry even when dsh-composer-tray
    // has collected this entry into its panel and is writing inline
    // position/visibility onto the entry root.
    portal: true,
    onSelect: select,
    onClose: () => { setOpen(false) },
    footer,
    anchor: h('button', {
      type: 'button',
      className: css.trigger,
      'aria-label': t?.('select.aria', { mode: currentLabel }),
      title: current?.description,
      disabled: busy,
      onClick: () => { setOpen(!open) },
    },
      // 图标区分「表达方式 / 思考引导」：两类名字风格相近，只靠文字难分辨。
      h('span', { className: css.triggerIcon, 'aria-hidden': true },
        current?.kind === 'method'
          ? h(IconThinkOutlineRegular, { size: 14 })
          : h(IconLayersOutlineRegular, { size: 14 }),
      ),
      h('span', { className: css.triggerLabel }, currentLabel),
      h(IconChevronDownOutlineRegular, { className: clsx(css.chevron, open && css.chevronOpen) }),
    ),
  }, error !== null && h('span', { className: css.error, role: 'status', title: error }, t?.('error.failed')))
}
