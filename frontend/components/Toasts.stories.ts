import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'
import type { Meta, StoryObj } from '@storybook/html-vite'

import { ActionButton } from './Button.ts'
import { demo } from '../storybook/demo.ts'
import { hstack } from '../../styled-system/patterns/index.js'
import { toastProviderProps, toastRequest, ToastTone, ToastViewport } from './Toasts.ts'

const meta = { title: 'Composants/Notifications' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const samples = {
  info: ['Synchronisation terminée', 'Les données sont à jour.'],
  success: ['Invitation envoyée', 'Inès Petit a reçu un e-mail.'],
  warning: ['Connexion lente', 'Les modifications partent avec du retard.'],
  error: ['Échec de l’enregistrement', 'Le serveur a refusé la modification.'],
} as const

const DemoMessage = UiSchema.TaggedEnum({ ClickedNotify: { tone: ToastTone } })

const Senders = Html.component({
  name: 'ToastSenders',
  model: Schema.Struct({ count: Schema.Number }),
  message: DemoMessage,
}).make({
  init: () => ({ count: 0 }),
  update: {
    ClickedNotify: ($, { tone }) => {
      const [title, description] = samples[tone]
      return $.evolve({ count: $.model.count + 1 }).send(
        ToastProvider,
        toastRequest(`${tone}-${$.model.count}`, tone, title, description),
      )
    },
  },
  view: h => {
    return h.div.class(hstack({ gap: '2', flexWrap: 'wrap' })).children(
      ToastTone.literals.map(tone => {
        return ActionButton(h, {
          label: samples[tone][0],
          variant: tone === 'error' ? 'danger' : 'secondary',
          onPress: DemoMessage.ClickedNotify({ tone }),
        }).key(tone)
      }),
    )
  },
})

const Root = Html.component({ name: 'ToastRoot', model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: $ => $.model,
  view: h => {
    return ToastProvider(h, {
      props: toastProviderProps,
      view: provider => h.div.children(Senders(h, {}), ToastViewport(h, provider)),
    })
  },
})

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: null,
      view: h => Root(h, {}),
    })
  },
}
