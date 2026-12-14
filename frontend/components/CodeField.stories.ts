import { Redacted } from 'effect'
import type { Meta, StoryObj } from '@storybook/html-vite'

import { demo } from '../storybook/demo.ts'
import { CodeField, emptyCode } from './CodeField.ts'

const meta = { title: 'Composants/Champs/Code à usage unique' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: emptyCode,
      view: (h, { act, set, state }) => {
        return CodeField(h, {
          key: 'code',
          label: 'Code de vérification',
          description: 'Saisissez le code reçu par e-mail.',
          value: state,
          onUpdate: set,
          onComplete: value => act('complet', Redacted.value(value)),
        })
      },
    })
  },
}

export const Erreur: Story = {
  render: () => {
    return demo({
      state: Redacted.make('1234'),
      view: (h, { set, state }) => {
        return CodeField(h, {
          key: 'code',
          label: 'Code',
          length: 4,
          value: state,
          error: 'Code invalide.',
          onUpdate: set,
        })
      },
    })
  },
}
