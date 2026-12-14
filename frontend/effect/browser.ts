import { Command } from 'effect/ui'
import { Effect, Queue, Schema, Stream } from 'effect'

import { today } from '../../src/domain/rules.ts'
import { publishCrumb, subscribeCrumb } from '../app/crumb.ts'

const currentHash = () => {
  const [path = '', query = ''] = window.location.hash.slice(1).split('?')
  return { path, params: new URLSearchParams(query) }
}

export const SetHashParams = Command.make(
  'app/SetHashParams',
  { args: { updates: Schema.Record(Schema.String, Schema.String) } },
  ({ updates }) => {
    return Effect.sync(() => {
      const { path, params } = currentHash()
      for (const [key, value] of Object.entries(updates)) {
        if (value === '') params.delete(key)
        else params.set(key, value)
      }
      const query = params.toString()
      window.history.replaceState(null, '', '#' + path + (query ? '?' + query : ''))
    })
  },
)

export const setHashParams = (updates: Record<string, string>) => SetHashParams.make({ updates }).pipe(Command.asNoop)

export const CopyText = Command.make('app/CopyText', { args: { text: Schema.String } }, ({ text }) => {
  return Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.as(true),
    Effect.orElseSucceed(() => false),
  )
})

export const Navigate = Command.make('app/Navigate', { args: { href: Schema.String } }, ({ href }) => {
  return Effect.sync(() => {
    window.location.hash = href.startsWith('#') ? href.slice(1) : href
  })
})

export const navigate = (href: string) => Navigate.make({ href }).pipe(Command.asNoop)

export const SetCrumb = Command.make('app/SetCrumb', { args: { label: Schema.String } }, ({ label }) => {
  return Effect.sync(() => publishCrumb(label))
})

export const setCrumb = (label: string) => SetCrumb.make({ label }).pipe(Command.asNoop)

export const CurrentRoute = Command.make('app/CurrentRoute', {}, () => {
  return Effect.sync(() => window.location.hash.slice(1))
})

export const SIGNED_IN = 'app:signed-in'
export const SignedIn = Command.make('app/SignedIn', {}, () => {
  return Effect.sync(() => {
    window.dispatchEvent(new Event(SIGNED_IN))
  })
})

export const WriteSetting = Command.make(
  'app/WriteSetting',
  { args: { key: Schema.String, value: Schema.String } },
  ({ key, value }) => {
    return Effect.sync(() => {
      try {
        localStorage.setItem(key, value)
      } catch {
        return
      }
    })
  },
)

export const DeviceSettings = Schema.Struct({ narrow: Schema.Boolean, setting: Schema.String })

export const deviceSettings = (key: string) => {
  return Stream.fromEffect(
    Effect.sync(() => {
      let setting = ''
      try {
        setting = localStorage.getItem(key) ?? ''
      } catch {
        setting = ''
      }
      return DeviceSettings.make({ narrow: window.matchMedia('(max-width: 767px)').matches, setting })
    }),
  )
}

const listen = <A>(subscribe: (emit: (value: A) => void) => () => void) => {
  return Stream.callback<A>(queue => {
    return Effect.acquireRelease(
      Effect.sync(() => subscribe(value => Queue.offerUnsafe(queue, value))),
      stop => Effect.sync(stop),
    )
  })
}

export const HashRoute = Schema.Struct({ path: Schema.String, query: Schema.String, today: Schema.String })

const readHash = () => {
  const [path = '', query = ''] = window.location.hash.slice(1).split('?')
  return HashRoute.make({ path: path || 'overview', query, today: today() })
}

export const hashChanges = listen<typeof HashRoute.Type>(emit => {
  const notify = () => emit(readHash())
  notify()
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
})

export const windowEvents = (name: string) => {
  return listen<void>(emit => {
    const notify = () => emit()
    window.addEventListener(name, notify)
    return () => window.removeEventListener(name, notify)
  })
}

export const narrowChanges = listen<boolean>(emit => {
  const query = window.matchMedia('(max-width: 767px)')
  const notify = () => emit(query.matches)
  notify()
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
})

export const crumbChanges = listen<string>(subscribeCrumb)

export const openShortcuts = listen<void>(emit => {
  const onKey = (event: KeyboardEvent) => {
    const modifier = event.metaKey || event.ctrlKey
    if (!modifier || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return
    event.preventDefault()
    emit()
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
})

export const watchVisualViewport = () => {
  const viewport = window.visualViewport
  if (!viewport) return
  const root = document.documentElement.style
  const update = () => {
    root.setProperty('--visual-viewport-top', `${viewport.offsetTop}px`)
    root.setProperty('--visual-viewport-height', `${viewport.height}px`)
  }
  update()
  viewport.addEventListener('resize', update)
  viewport.addEventListener('scroll', update)
}

export const GoBack = Command.make('app/GoBack', {}, () => Effect.sync(() => window.history.back()))

export const ThemeMode = Schema.Literals(['light', 'dark', 'system'])
export type ThemeMode = typeof ThemeMode.Type
export const THEME_SETTING = 'app-theme-mode'

export const applyTheme = (mode: ThemeMode) => {
  if (mode === 'system') delete document.documentElement.dataset['theme']
  else document.documentElement.dataset['theme'] = mode
}

export const savedTheme = (): ThemeMode => {
  try {
    return ThemeMode.literals.find(mode => mode === localStorage.getItem(THEME_SETTING)) ?? 'dark'
  } catch {
    return 'dark'
  }
}

export const SetTheme = Command.make('app/SetTheme', { args: { mode: ThemeMode } }, ({ mode }) => {
  return Effect.sync(() => {
    applyTheme(mode)
    try {
      localStorage.setItem(THEME_SETTING, mode)
    } catch {
      return
    }
  })
})

export const ClearInvite = Command.make('app/ClearInvite', {}, () => {
  return Effect.sync(() => {
    if (new URL(window.location.href).searchParams.has('invite')) {
      window.history.replaceState(null, '', window.location.pathname + '#overview')
    }
  })
})

export const inviteToken = () => new URL(window.location.href).searchParams.get('invite') ?? ''

export const OpenWorkspace = Command.make('app/OpenWorkspace', {}, () => {
  return Effect.sync(() => {
    window.location.hash = 'overview'
    window.location.reload()
  })
})
