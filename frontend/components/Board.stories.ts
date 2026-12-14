import type { Meta, StoryObj } from '@storybook/html-vite'

import { Board } from './Board.ts'
import { Token } from './Token.ts'
import { demo } from '../storybook/demo.ts'

const meta = { title: 'Composants/Kanban' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const titles = { todo: 'À faire', doing: 'En cours', done: 'Terminé' } as const
type ColumnId = keyof typeof titles

const initial: Record<ColumnId, ReadonlyArray<string>> = {
  todo: ['Changer la serrure', 'Repeindre le hall'],
  doing: ['Réparer la fuite'],
  done: ['Nettoyer la cave'],
}

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: initial,
      view: (h, { set, state }) => {
        return Board(h, {
          key: 'works',
          label: 'Travaux',
          columns: (Object.keys(titles) as ReadonlyArray<ColumnId>).map(id => {
            return {
              id,
              title: titles[id],
              count: Token(h, String(state[id].length)),
              cards: state[id].map(label => ({ id: label, label, content: [label] })),
            }
          }),
          onMove: ({ id, to }) => {
            const without = (column: ColumnId) => state[column].filter(card => card !== id)
            const next = { todo: without('todo'), doing: without('doing'), done: without('done') }
            const target = to as ColumnId
            return set({ ...next, [target]: [...next[target], id] })
          },
        })
      },
    })
  },
}
