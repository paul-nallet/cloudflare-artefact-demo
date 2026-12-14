import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { Card } from '../../components/Card.ts'
import { Page } from '../../components/Page.ts'
import { Text } from '../../components/Text.ts'
import { roleLabels } from '../../lib/labels.ts'
import { Me } from '../../../src/domain/accounts.ts'
import { LinkButton } from '../../components/Button.ts'
import { stack } from '../../../styled-system/patterns/index.js'

export const OverviewMessage = UiSchema.TaggedEnum({ Ignored: {} })

export const Overview = Html.component({
  name: 'Overview',
  props: Schema.Struct({ me: Me }),
  model: Schema.Struct({}),
  message: OverviewMessage,
}).make({
  init: () => ({}),
  update: { Ignored: $ => $.model },
  view: h => {
    const { me } = h.props
    return Page(h, {
      title: 'Bonjour ' + me.name,
      description: me.workspaceName + ' · ' + roleLabels[me.role],
      children: [
        Card(h, {
          title: 'Point de départ',
          children: [
            h.div
              .class(stack({ gap: '3' }))
              .children(
                Text(h).children(
                  'Ce socle fournit l’authentification, les espaces de travail, l’équipe, la synchronisation et la barre d’actions ⌘K.',
                ),
                Text(h, { tone: 'muted' }).children(
                  'Ajoutez un domaine : migration, schémas dans src/domain, service, handlers, endpoint dans src/api/Api.ts, puis une page dans frontend/features.',
                ),
                me.role === 'admin' ? LinkButton(h, { label: 'Inviter l’équipe', href: '#team' }) : null,
              ),
          ],
        }),
      ],
    })
  },
})
