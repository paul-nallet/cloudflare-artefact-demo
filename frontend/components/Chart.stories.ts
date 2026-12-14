import type { Meta, StoryObj } from '@storybook/html-vite'

import { Chart } from './Chart.ts'
import { demo } from '../storybook/demo.ts'
import { euroLabel, numberLabel } from '../lib/format.ts'

const meta = { title: 'Composants/Graphique' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const months = ['Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.']

export const BarresEtCourbe: Story = {
  name: 'Barres et courbe',
  render: () => {
    return demo({
      state: null,
      view: h => {
        return Chart(h, {
          label: 'Chiffre d’affaires et marge',
          categories: months,
          format: euroLabel,
          formatRight: value => numberLabel(value, 0) + ' %',
          series: [
            {
              name: 'Chiffre d’affaires',
              kind: 'bar',
              values: [1_240_000, 1_380_000, 990_000, 1_560_000, 1_720_000, 1_610_000],
            },
            { name: 'Marge', kind: 'line', axis: 'right', tone: 1, values: [22, 25, 18, 27, 29, 26] },
          ],
        })
      },
    })
  },
}

export const Empile: Story = {
  name: 'Empilé',
  render: () => {
    return demo({
      state: null,
      view: h => {
        return Chart(h, {
          label: 'Interventions par type',
          categories: months,
          stacked: true,
          format: value => numberLabel(value, 0),
          series: [
            { name: 'Ménage', kind: 'bar', values: [12, 15, 11, 18, 20, 16] },
            { name: 'Travaux', kind: 'bar', tone: 1, values: [4, 3, 6, 5, 2, 4] },
            { name: 'Visites', kind: 'bar', tone: 2, values: [2, 2, 1, 3, 4, 2] },
          ],
        })
      },
    })
  },
}

export const Aire: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return Chart(h, {
          label: 'Membres actifs',
          categories: months,
          height: 200,
          format: value => numberLabel(value, 0),
          series: [{ name: 'Membres', kind: 'area', values: [3, 4, 4, 6, 7, 9] }],
        })
      },
    })
  },
}
