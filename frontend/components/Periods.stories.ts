import type { Meta, StoryObj } from '@storybook/html-vite'

import { PeriodNav } from './PeriodNav.ts'
import { demo } from '../storybook/demo.ts'
import { MonthPicker } from './MonthPicker.ts'
import { monthYearLabel, shiftPeriod } from '../lib/format.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Périodes' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Navigation: Story = {
  render: () => {
    return demo({
      state: '2026-12',
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'start', gap: '4' })).children(
          PeriodNav(h, {
            label: 'Période',
            previous: 'Mois précédent',
            current: 'Ce mois-ci',
            next: 'Mois suivant',
            onPrevious: set(shiftPeriod(state, -1)),
            onCurrent: set('2026-12'),
            onNext: set(shiftPeriod(state, 1)),
          }),
          MonthPicker(h, {
            key: 'month',
            props: { label: monthYearLabel(state), date: state + '-01' },
            onEmit: { Picked: ({ month }) => set(month) },
          }),
        )
      },
    })
  },
}
