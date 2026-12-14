import type { Html } from 'effect/ui/html'
import { Avatar as KitAvatar } from 'effect/ui/kit'

import { avatar } from '../../styled-system/recipes/index.js'

export interface AvatarOptions {
  readonly key: string
  readonly name: string
  readonly src?: string | undefined
  readonly size?: 'sm' | 'md' | 'lg' | undefined
}

export const initials = (name: string) => {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word.charAt(0))
    .join('')
}

export const Avatar = <M>(h: Html.H<M>, options: AvatarOptions) => {
  const parts = avatar({ size: options.size ?? 'md' })
  return KitAvatar(h, {
    key: options.key,
    props: options.src === undefined ? {} : { src: options.src },
    view: a => {
      return a
        .root(h.span.class(parts.root).attrs({ 'role': 'img', 'aria-label': options.name }))
        .children(
          a.image(h.img.class(parts.image).attr('alt', '')) ?? null,
          a.fallback(h.span.class(parts.fallback).attr('aria-hidden', 'true'))?.children(initials(options.name)) ??
            null,
        )
    },
  })
}
