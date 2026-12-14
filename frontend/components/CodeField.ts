import { Redacted } from 'effect'
import { OTPField } from 'effect/ui/kit'
import type { Html } from 'effect/ui/html'

import { field, otp } from '../../styled-system/recipes/index.js'

export interface CodeFieldOptions<M> {
  readonly key: string
  readonly label: string
  readonly value: Redacted.Redacted<string>
  readonly length?: number | undefined
  readonly description?: string | undefined
  readonly error?: string | undefined
  readonly disabled?: boolean | undefined
  readonly onUpdate: (value: Redacted.Redacted<string>) => M
  readonly onComplete?: ((value: Redacted.Redacted<string>) => M) | undefined
}

export const CodeField = <M>(h: Html.H<M>, options: CodeFieldOptions<M>) => {
  const frame = field({ hiddenLabel: false })
  const parts = otp()
  const length = options.length ?? 6
  const labelId = options.key + '-label'
  return h.div.class(frame.root).children(
    h.span.class(frame.label).attr('id', labelId).children(options.label),
    options.description ? h.p.class(frame.description).children(options.description) : null,
    OTPField(h, {
      key: options.key,
      props: {
        value: options.value,
        length,
        validationType: 'numeric',
        inputMode: 'numeric',
        autoComplete: 'one-time-code',
        disabled: options.disabled === true,
      },
      onEmit: {
        Updated: ({ value }) => options.onUpdate(value),
        Completed: ({ value }) => (options.onComplete ? options.onComplete(value) : options.onUpdate(value)),
        Rejected: () => undefined,
      },
      view: code => {
        return code.root(h.div.class(parts.root).attrs({ 'role': 'group', 'aria-labelledby': labelId })).children(
          Array.from({ length }, (_, index) => {
            return code
              .input({
                element: h.input
                  .key(String(index))
                  .class(parts.input)
                  .attrs(options.error ? { 'aria-invalid': 'true' } : {}),
                index,
              })
              .attr('aria-label', `Chiffre ${index + 1} sur ${length}`)
          }),
        )
      },
    }),
    options.error ? h.p.class(frame.error).attr('role', 'alert').children(options.error) : null,
  )
}

export const emptyCode = Redacted.make('')
