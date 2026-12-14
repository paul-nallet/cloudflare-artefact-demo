import { Schema } from 'effect'
import type { Meta, StoryObj } from '@storybook/html-vite'

import { SwitchField } from './Fields.ts'
import { demo } from '../storybook/demo.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const SwitchArgs = Schema.Struct({ label: Schema.String, disabled: Schema.Boolean })
type SwitchArgs = typeof SwitchArgs.Type

const meta = {
  title: 'Composants/Champs/Interrupteur',
  args: { label: 'Recevoir les notifications', disabled: false },
} satisfies Meta<SwitchArgs>

export default meta

type Story = StoryObj<SwitchArgs>

export const Interactif: Story = {
  render: args => {
    return demo({
      state: true,
      view: (h, { set, state }) => {
        return SwitchField(h, { label: args.label, disabled: args.disabled, checked: state, onToggle: set })
      },
    })
  },
}

export const Etats: Story = {
  name: 'États',
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div.class(vstack({ alignItems: 'start', gap: '3' })).children(
          SwitchField(h, { label: 'Activé', checked: true, onToggle: value => act('activé', value) }),
          SwitchField(h, { label: 'Désactivé', checked: false, onToggle: value => act('désactivé', value) }),
          SwitchField(h, {
            label: 'Activé, verrouillé',
            checked: true,
            disabled: true,
            onToggle: () => act('verrouillé'),
          }),
          SwitchField(h, {
            label: 'Éteint, verrouillé',
            checked: false,
            disabled: true,
            onToggle: () => act('verrouillé'),
          }),
        )
      },
    })
  },
}
