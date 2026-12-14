import type { Meta, StoryObj } from '@storybook/html-vite'

import { Text } from './Text.ts'
import { demo } from '../storybook/demo.ts'
import { dateLabel } from '../lib/format.ts'
import { vstack } from '../../styled-system/patterns/index.js'
import { type DateRange, DateRangeCalendar } from './DateRangeCalendar.ts'

const meta = { title: 'Composants/Champs/Période' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const story = (months: number): Story => {
  return {
    render: () => {
      return demo({
        state: { start: '2026-12-08', end: '2026-12-14' } as DateRange | null,
        view: (h, { set, state }) => {
          return h.div.class(vstack({ alignItems: 'start', gap: '3' })).children(
            DateRangeCalendar(h, {
              key: 'range',
              props: { label: 'Période du rapport', today: '2026-12-11', value: state, months },
              onEmit: { Picked: range => set({ start: range.start, end: range.end }) },
            }),
            Text(h, { tone: 'muted' }).children(
              state ? `Du ${dateLabel(state.start)} au ${dateLabel(state.end)}` : 'Aucune période',
            ),
          )
        },
      })
    },
  }
}

export const UnMois: Story = { ...story(1), name: 'Un mois' }

export const DeuxMois: Story = { ...story(2), name: 'Deux mois' }
