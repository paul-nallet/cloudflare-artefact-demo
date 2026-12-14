import type { Meta, StoryObj } from '@storybook/html-vite'

import { Text } from './Text.ts'
import { Token } from './Token.ts'
import { Avatar } from './Avatar.ts'
import { demo } from '../storybook/demo.ts'
import { PreviewLink } from './PreviewLink.ts'
import { hstack, vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Aperçu de lien' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Membre: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return Text(h).children(
          'Tâche assignée à ',
          PreviewLink(h, {
            key: 'member',
            props: { href: '#team/2', label: 'Louis Bernard', title: 'Louis Bernard' },
            slots: {
              content: h.div
                .class(vstack({ alignItems: 'start', gap: '2' }))
                .children(
                  h.div
                    .class(hstack({ gap: '2' }))
                    .children(
                      Avatar(h, { key: 'lb', name: 'Louis Bernard', size: 'sm' }),
                      Token(h, 'Membre', 'accent'),
                    ),
                  'louis@exemple.fr · 12 tâches ouvertes',
                ),
            },
          }),
          ', à rendre vendredi.',
        )
      },
    })
  },
}
