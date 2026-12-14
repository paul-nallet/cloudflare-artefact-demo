import { Schema } from 'effect'
import type { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'
import {
  Alert02Icon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from '@hugeicons/core-free-icons'

import { Icon } from './Icon.ts'
import { buttonClass } from './Button.ts'
import { toast as toastRecipe } from '../../styled-system/recipes/index.js'

export const ToastTone = Schema.Literals(['info', 'success', 'warning', 'error'])
export type ToastTone = typeof ToastTone.Type

const icons = {
  info: InformationCircleIcon,
  success: CheckmarkCircle02Icon,
  warning: Alert02Icon,
  error: CancelCircleIcon,
} as const

const toneOf = (type: string | undefined): ToastTone => ToastTone.literals.find(tone => tone === type) ?? 'info'

export const toastRequest = (id: string, tone: ToastTone, title: string, description?: string) => {
  return {
    _tag: 'RequestedAdd' as const,
    toast: {
      id,
      title,
      type: tone,
      priority: tone === 'error' ? ('high' as const) : ('low' as const),
      ...(description === undefined ? {} : { description }),
    },
  }
}

type ToastParts = Parameters<Parameters<typeof ToastProvider>[1]['view']>[0]

export const ToastViewport = <M>(h: Html.H<M>, provider: ToastParts) => {
  const parts = toastRecipe()
  return provider.viewport(h.div.class(parts.viewport)).children(
    provider.toasts.map(toast => {
      return provider.root({ element: h.div.key(toast.id).class(parts.root), toast }).children(
        Icon(h, icons[toneOf(toast.type)]),
        provider
          .content({ element: h.div.class(parts.content), toast })
          .children(
            provider.title({ element: h.strong.class(parts.title), toast }).children(toast.title ?? ''),
            toast.description === undefined
              ? null
              : provider.description({ element: h.p.class(parts.description), toast }).children(toast.description),
          ),
        provider
          .close({
            element: h.button
              .class(buttonClass({ variant: 'ghost', size: 'sm', iconOnly: true }))
              .attr('aria-label', 'Fermer la notification'),
            toast,
          })
          .children(Icon(h, Cancel01Icon)),
      )
    }),
  )
}

export const toastProviderProps = { limit: 3, timeout: 5000, swipeDirections: ['right', 'down'] } as const
