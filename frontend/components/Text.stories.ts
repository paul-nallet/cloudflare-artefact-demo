import type { Meta, StoryObj } from '@storybook/html-vite'
import { Alert02Icon, Tick02Icon } from '@hugeicons/core-free-icons'

import { Markdown } from './Markdown.ts'
import { Badge, Token } from './Token.ts'
import { demo } from '../storybook/demo.ts'
import { Heading, Link, Span, Text } from './Text.ts'
import { hstack, vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Fondations/Texte' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const column = vstack({ alignItems: 'stretch', gap: '3', maxWidth: '2xl' })

export const Typographie: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(column)
          .children(
            Heading(h, 1).children('Titre de niveau 1'),
            Heading(h, 2).children('Titre de niveau 2'),
            Heading(h, 3).children('Titre de niveau 3'),
            Heading(h, 4).children('Titre de niveau 4'),
            Text(h, { size: 'lg' }).children('Texte large, pour une introduction.'),
            Text(h).children('Texte courant : Satoshi, 14 px, interligne 1,5.'),
            Text(h, { tone: 'muted', size: 'xs' }).children('Texte secondaire, petit.'),
            h.p
              .class(hstack({ gap: '4', flexWrap: 'wrap' }))
              .children(
                Span(h, { tone: 'accent', bold: true }).children('Accent'),
                Span(h, { tone: 'success' }).children('Succès'),
                Span(h, { tone: 'warning' }).children('Avertissement'),
                Span(h, { tone: 'danger' }).children('Danger'),
                Span(h, { numeric: true }).children('1 234,56 €'),
              ),
            Text(h).children('Un ', Link(h, '#', ['lien dans le texte']), ' reste souligné.'),
          )
      },
    })
  },
}

export const JetonsEtPastilles: Story = {
  name: 'Jetons et pastilles',
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(column)
          .children(
            h.div
              .class(hstack({ gap: '2', flexWrap: 'wrap' }))
              .children(
                Token(h, 'Neutre'),
                Token(h, 'Accent', 'accent'),
                Token(h, 'Validé', 'green', Tick02Icon),
                Token(h, 'En retard', 'red', Alert02Icon),
                Token(h, 'À revoir', 'orange'),
                Token(h, 'Info', 'blue'),
                Token(h, 'Projet', 'purple'),
              ),
            h.div
              .class(hstack({ gap: '2' }))
              .children(
                Badge(h, 3),
                Badge(h, 12, 'accent'),
                Badge(h, '!', 'error'),
                Badge(h, 5, 'warning'),
                Badge(h, 'OK', 'success'),
              ),
          )
      },
    })
  },
}

export const MarkdownSimple: Story = {
  name: 'Markdown',
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(column)
          .children(
            Markdown(
              h,
              'Le **socle** affiche un Markdown réduit.\n\n- listes à puces\n- texte en **gras**\n\n1. listes numérotées\n2. paragraphes',
            ),
          )
      },
    })
  },
}
