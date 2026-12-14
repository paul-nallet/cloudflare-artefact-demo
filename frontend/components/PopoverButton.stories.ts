import type { Meta, StoryObj } from '@storybook/html-vite'
import { FilterIcon, InformationCircleIcon } from '@hugeicons/core-free-icons'

import { Icon } from './Icon.ts'
import { SwitchField } from './Fields.ts'
import { demo } from '../storybook/demo.ts'
import { PopoverButton } from './PopoverButton.ts'
import { hstack, vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Popover' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Filtres: Story = {
  render: () => {
    return demo({
      state: { archived: false, mine: true },
      view: (h, { set, state }) => {
        return h.div.class(hstack({ gap: '2' })).children(
          PopoverButton(h, {
            key: 'filters',
            props: {
              label: 'Filtres',
              title: 'Filtrer la liste',
              description: 'Les filtres s’appliquent immédiatement.',
            },
            slots: {
              trigger: [Icon(h, FilterIcon), 'Filtres'],
              content: h.div.class(vstack({ alignItems: 'stretch', gap: '3' })).children(
                SwitchField(h, {
                  label: 'Mes éléments',
                  checked: state.mine,
                  onToggle: mine => set({ ...state, mine }),
                }),
                SwitchField(h, {
                  label: 'Inclure les archives',
                  checked: state.archived,
                  onToggle: archived => set({ ...state, archived }),
                }),
              ),
            },
          }),
          PopoverButton(h, {
            key: 'help',
            props: { label: 'Aide', title: 'Synchronisation', variant: 'ghost', iconOnly: true },
            slots: {
              trigger: Icon(h, InformationCircleIcon),
              content: h.p.children('Les données se rechargent quand la version de l’espace change.'),
            },
          }),
        )
      },
    })
  },
}
