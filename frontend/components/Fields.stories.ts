import { Schema } from 'effect'
import type { Meta, StoryObj } from '@storybook/html-vite'

import { demo } from '../storybook/demo.ts'
import { vstack } from '../../styled-system/patterns/index.js'
import {
  CheckboxField,
  CheckboxList,
  FieldRow,
  IntegerField,
  SelectField,
  SwitchField,
  TextAreaField,
  TextField,
} from './Fields.ts'

const meta = { title: 'Composants/Champs/Saisie' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const column = vstack({ alignItems: 'stretch', gap: '5', maxWidth: 'md' })

const Form = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  password: Schema.String,
  quantity: Schema.String,
  notes: Schema.String,
  date: Schema.String,
})
type Form = typeof Form.Type

const initialForm: Form = {
  name: 'Camille Martin',
  email: '',
  password: '',
  quantity: '12',
  notes: '',
  date: '2026-12-11',
}

export const Texte: Story = {
  render: () => {
    return demo({
      state: initialForm,
      view: (h, { set, state }) => {
        return h.div.class(column).children(
          TextField(h, { key: 'name', label: 'Nom', value: state.name, onUpdate: name => set({ ...state, name }) }),
          TextField(h, {
            key: 'email',
            label: 'E-mail',
            type: 'email',
            placeholder: 'nom@exemple.fr',
            description: 'L’invitation part à cette adresse.',
            value: state.email,
            onUpdate: email => set({ ...state, email }),
          }),
          TextField(h, {
            key: 'password',
            label: 'Mot de passe',
            type: 'password',
            value: state.password,
            error: 'Au moins 12 caractères.',
            onUpdate: password => set({ ...state, password }),
          }),
          TextField(h, {
            key: 'date',
            label: 'Date',
            type: 'date',
            value: state.date,
            onUpdate: date => set({ ...state, date }),
          }),
          TextField(h, {
            key: 'off',
            label: 'Désactivé',
            value: 'Lecture seule',
            disabled: true,
            onUpdate: () => set(state),
          }),
          TextField(h, {
            key: 'nickname',
            label: 'Surnom',
            optional: true,
            value: '',
            onUpdate: () => set(state),
          }),
        )
      },
    })
  },
}

export const NombreEtZone: Story = {
  name: 'Nombre et zone de texte',
  render: () => {
    return demo({
      state: initialForm,
      view: (h, { set, state }) => {
        return h.div.class(column).children(
          IntegerField(h, {
            key: 'quantity',
            label: 'Quantité',
            min: 0,
            max: 999,
            value: state.quantity,
            onUpdate: quantity => set({ ...state, quantity }),
          }),
          TextAreaField(h, {
            key: 'notes',
            label: 'Notes',
            placeholder: 'Contexte, consignes…',
            maxLength: 500,
            value: state.notes,
            onUpdate: notes => set({ ...state, notes }),
          }),
        )
      },
    })
  },
}

export const ListeNative: Story = {
  name: 'Liste native',
  render: () => {
    return demo({
      state: '' as string,
      view: (h, { set, state }) => {
        return h.div.class(column).children(
          SelectField(h, {
            key: 'role',
            label: 'Rôle',
            placeholder: 'Choisir un rôle',
            value: state,
            options: [
              { value: 'admin', label: 'Administrateur', group: 'Équipe' },
              { value: 'member', label: 'Membre', group: 'Équipe' },
              { value: 'guest', label: 'Invité', group: 'Externe' },
            ],
            onUpdate: set,
          }),
        )
      },
    })
  },
}

const Choices = Schema.Struct({ terms: Schema.Boolean, notify: Schema.Boolean, tags: Schema.Array(Schema.String) })
type Choices = typeof Choices.Type

export const Cases: Story = {
  name: 'Cases et interrupteurs',
  render: () => {
    return demo({
      state: { terms: false, notify: true, tags: ['linge'] } as Choices,
      view: (h, { set, state }) => {
        return h.div.class(column).children(
          CheckboxField(h, {
            key: 'terms',
            label: 'J’accepte les conditions',
            checked: state.terms,
            onToggle: terms => set({ ...state, terms }),
          }),
          CheckboxField(h, {
            key: 'locked',
            label: 'Désactivée',
            checked: true,
            disabled: true,
            onToggle: () => set(state),
          }),
          SwitchField(h, {
            label: 'Notifications',
            checked: state.notify,
            onToggle: notify => set({ ...state, notify }),
          }),
          SwitchField(h, { label: 'Désactivé', checked: false, disabled: true, onToggle: () => set(state) }),
          CheckboxList(h, {
            key: 'tags',
            label: 'Catégories',
            description: 'Plusieurs choix possibles.',
            options: [
              { value: 'linge', label: 'Linge' },
              { value: 'entretien', label: 'Entretien' },
              { value: 'travaux', label: 'Travaux' },
            ],
            value: state.tags,
            onToggle: (tag, checked) => {
              return set({ ...state, tags: checked ? [...state.tags, tag] : state.tags.filter(item => item !== tag) })
            },
          }),
        )
      },
    })
  },
}

export const LigneDeFiltres: Story = {
  name: 'Ligne de filtres',
  render: () => {
    return demo({
      state: { query: '', status: '' },
      view: (h, { set, state }) => {
        return FieldRow(h, 'filters').children(
          TextField(h, {
            key: 'query',
            label: 'Recherche',
            type: 'search',
            placeholder: 'Nom, e-mail…',
            value: state.query,
            onUpdate: query => set({ ...state, query }),
          }),
          SelectField(h, {
            key: 'status',
            label: 'Statut',
            placeholder: 'Tous',
            value: state.status,
            options: [
              { value: 'active', label: 'Actif' },
              { value: 'invited', label: 'Invité' },
            ],
            onUpdate: status => set({ ...state, status }),
          }),
        )
      },
    })
  },
}
