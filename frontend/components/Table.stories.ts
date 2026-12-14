import type { Meta, StoryObj } from '@storybook/html-vite'

import { Token } from './Token.ts'
import { demo } from '../storybook/demo.ts'
import { ActionMenu } from './ActionMenu.ts'
import { DataTable, Pagination } from './Table.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Tableau' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const members = [
  { id: '1', name: 'Camille Martin', email: 'camille@exemple.fr', role: 'Administratrice', status: 'active', seats: 4 },
  { id: '2', name: 'Louis Bernard', email: 'louis@exemple.fr', role: 'Membre', status: 'active', seats: 1 },
  { id: '3', name: 'Inès Petit', email: 'ines@exemple.fr', role: 'Membre', status: 'invited', seats: 0 },
  { id: '4', name: 'Hugo Leroy', email: 'hugo@exemple.fr', role: 'Membre', status: 'disabled', seats: 2 },
]
type Member = (typeof members)[number]

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: { page: 1, open: '' },
      view: (h, { act, set, state }) => {
        const status = (member: Member) => {
          if (member.status === 'active') return Token(h, 'Actif', 'green')
          if (member.status === 'invited') return Token(h, 'Invité', 'orange')
          return Token(h, 'Désactivé')
        }
        return h.div.class(vstack({ alignItems: 'stretch', gap: '3' })).children(
          DataTable<Member, ReturnType<typeof set>>(h, {
            label: 'Membres de l’équipe',
            rows: members,
            rowKey: member => member.id,
            onRowPress: member => act('ouvrir', member.id),
            columns: [
              { key: 'name', header: 'Nom', cell: member => member.name },
              { key: 'email', header: 'E-mail', cell: member => member.email },
              { key: 'role', header: 'Rôle', cell: member => member.role },
              { key: 'status', header: 'Statut', cell: status },
              { key: 'seats', header: 'Accès', align: 'end', nowrap: true, cell: member => String(member.seats) },
              {
                key: 'actions',
                header: 'Actions',
                align: 'end',
                cell: member => {
                  return ActionMenu(h, {
                    key: 'menu-' + member.id,
                    props: {
                      label: 'Actions pour ' + member.name,
                      actions: [
                        { value: 'edit', label: 'Modifier' },
                        { value: 'remove', label: 'Retirer de l’équipe', danger: true },
                      ],
                    },
                    onEmit: { Picked: ({ value }) => act(value, member.id) },
                  })
                },
              },
            ],
          }),
          Pagination(h, {
            label: 'Pages des membres',
            page: state.page,
            total: 42,
            pageSize: 10,
            onPage: page => set({ ...state, page }),
          }),
        )
      },
    })
  },
}

export const LignesDepliables: Story = {
  name: 'Lignes dépliables',
  render: () => {
    return demo({
      state: '2',
      view: (h, { set, state }) => {
        return DataTable<Member, ReturnType<typeof set>>(h, {
          label: 'Membres',
          rows: members,
          rowKey: member => member.id,
          onRowPress: member => set(state === member.id ? '' : member.id),
          expanded: member => (member.id === state ? ['Dernière connexion : hier à 18 h 42.'] : null),
          columns: [
            { key: 'name', header: 'Nom', cell: member => member.name },
            { key: 'role', header: 'Rôle', cell: member => member.role },
          ],
        })
      },
    })
  },
}
