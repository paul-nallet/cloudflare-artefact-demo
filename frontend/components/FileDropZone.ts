import { FileDrop } from 'effect/ui/kit'
import type { Html } from 'effect/ui/html'
import { CloudUploadIcon } from '@hugeicons/core-free-icons'

import { Icon } from './Icon.ts'
import { buttonClass } from './Button.ts'
import { fileDrop } from '../../styled-system/recipes/index.js'

const reasons = {
  'file-too-large': 'Fichier trop volumineux.',
  'invalid-type': 'Type de fichier non accepté.',
  'too-many-files': 'Trop de fichiers.',
} as const

export interface FileDropZoneOptions<M> {
  readonly key: string
  readonly title: string
  readonly hint?: string | undefined
  readonly buttonLabel?: string | undefined
  readonly accept?: ReadonlyArray<string> | undefined
  readonly multiple?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly onPick: (files: ReadonlyArray<File>) => M
  readonly onReject?: ((message: string) => M) | undefined
}

export const FileDropZone = <M>(h: Html.H<M>, options: FileDropZoneOptions<M>) => {
  const parts = fileDrop()
  return FileDrop(h, {
    key: options.key,
    props: {
      multiple: options.multiple === true,
      disabled: options.disabled === true,
      ...(options.accept === undefined ? {} : { accept: options.accept }),
    },
    onEmit: {
      Picked: ({ files }) => options.onPick(files),
      Rejected: ({ reason }) => options.onReject?.(reasons[reason]),
    },
    view: drop => {
      return drop
        .root(h.div.class(parts.root))
        .children(
          h.span.class(parts.icon).children(Icon(h, CloudUploadIcon)),
          h.p.class(parts.title).children(options.title),
          options.hint ? h.p.class(parts.hint).children(options.hint) : null,
          drop
            .trigger(h.button.class(buttonClass({ variant: 'secondary', size: 'sm' })))
            .children(options.buttonLabel ?? 'Choisir un fichier'),
        )
    },
  })
}
