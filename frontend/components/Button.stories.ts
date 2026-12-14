import type { Meta, StoryObj } from '@storybook/html-vite'
import { Add01Icon, Delete02Icon } from '@hugeicons/core-free-icons'

import { demo } from '../storybook/demo.ts'
import { hstack } from '../../styled-system/patterns/index.js'
import { ActionButton, type ButtonOptions, LinkButton, ToggleButton } from './Button.ts'

const row = hstack({ gap: '2', flexWrap: 'wrap' })

type Args = Omit<ButtonOptions<never>, 'element' | 'icon' | 'onPress'>

const meta = {
  title: 'Composants/Bouton',
  args: { label: 'Enregistrer', variant: 'primary', size: 'md', disabled: false, busy: false, full: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger', 'link'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: args => demo({ state: null, view: (h, { act }) => ActionButton(h, { ...args, onPress: act('onPress') }) }),
} satisfies Meta<Args>

export default meta

type Story = StoryObj<typeof meta>

export const Principal: Story = {}

export const Variantes: Story = {
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div.class(row).children(
          (['primary', 'secondary', 'ghost', 'danger', 'link'] as const).map(variant => {
            return ActionButton(h, { label: variant, variant, onPress: act('onPress', variant) })
          }),
        )
      },
    })
  },
}

export const AvecIcone: Story = {
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div.class(row).children(
          ActionButton(h, { label: 'Ajouter', variant: 'primary', icon: Add01Icon, onPress: act('ajouter') }),
          ActionButton(h, {
            label: 'Supprimer',
            variant: 'danger',
            icon: Delete02Icon,
            iconOnly: true,
            onPress: act('supprimer'),
          }),
        )
      },
    })
  },
}

export const Bascule: Story = {
  render: () => {
    return demo({
      state: false,
      view: (h, { set, state }) => ToggleButton(h, { label: 'Panneau', pressed: state, onToggle: set }),
    })
  },
}

export const Lien: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => LinkButton(h, { label: 'Ouvrir la fiche', href: '#', variant: 'secondary' }),
    })
  },
}
