import { action } from 'storybook/actions'
import { UiSchema, type View } from 'effect/ui'
import { BrowserHost, Html } from 'effect/ui/html'
import { Effect, Fiber, Layer, Schema } from 'effect'

export const DemoMessage = UiSchema.TaggedEnum({
  Changed: { state: Schema.Unknown },
  Acted: { name: Schema.String, value: Schema.Unknown },
})
export type DemoMessage = typeof DemoMessage.Type

const DemoEvents = UiSchema.TaggedEnum({ Acted: { name: Schema.String, value: Schema.Unknown } })

export interface DemoContext<S> {
  readonly state: S
  readonly set: (state: S) => DemoMessage
  readonly act: (name: string, value?: unknown) => DemoMessage
}

export interface DemoOptions<S> {
  readonly state: S
  readonly view: (h: Html.H<DemoMessage>, demo: DemoContext<S>) => View.Content<DemoMessage, unknown>
}

export const demoComponent = <S>(options: DemoOptions<S>) => {
  return Html.component({
    name: 'Demo',
    model: Schema.Struct({ state: Schema.Unknown }),
    message: DemoMessage,
    events: DemoEvents,
  }).make({
    init: () => ({ state: options.state }),
    update: {
      Changed: ($, { state }) => $.evolve({ state }),
      Acted: ($, { name, value }) => $.emit(DemoEvents.Acted({ name, value })),
    },
    view: (h, model) => {
      return options.view(h, {
        // L'état du modèle est celui que la story a posé par `init` puis par `set`.
        state: model.state as S,
        set: state => DemoMessage.Changed({ state }),
        act: (name, value) => DemoMessage.Acted({ name, value }),
      })
    },
  })
}

let current: Fiber.Fiber<unknown> | undefined

export const demo = <S>(options: DemoOptions<S>) => {
  if (current) Effect.runFork(Fiber.interrupt(current))
  const container = document.createElement('div')
  const mount = BrowserHost.mount(demoComponent(options), {}, container, {
    head: false,
    onEmit: event => action(event.name)(event.value),
  })
  // Les vues du kit remontent des besoins non inférés ; une story ne demande aucun service.
  current = Effect.runFork(Layer.launch(mount as Layer.Layer<never>))
  return container
}
