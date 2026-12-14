import type { Html } from 'effect/ui/html'

export type IconNode = ReadonlyArray<readonly [string, Readonly<Record<string, number | string>>]>

const attribute = (name: string) => name.replaceAll(/[A-Z]/g, letter => '-' + letter.toLowerCase())

const shape = <M>(h: Html.H<M>, [tag, attrs]: IconNode[number]) => {
  const values = Object.fromEntries(
    Object.entries(attrs)
      .filter(([name]) => name !== 'key')
      .map(([name, value]) => [attribute(name), String(value)]),
  )
  switch (tag) {
    case 'circle':
      return h.circle.attrs(values)
    case 'ellipse':
      return h.ellipse.attrs(values)
    case 'line':
      return h.line.attrs(values)
    case 'polygon':
      return h.polygon.attrs(values)
    case 'polyline':
      return h.polyline.attrs(values)
    case 'rect':
      return h.rect.attrs(values)
    default:
      return h.path.attrs(values)
  }
}

export const Icon = <M>(h: Html.H<M>, icon: IconNode, label?: string) => {
  return h.svg
    .attrs({
      viewBox: '0 0 24 24',
      fill: 'none',
      ...(label ? { 'role': 'img', 'aria-label': label } : { 'aria-hidden': 'true' }),
    })
    .children(icon.map(node => shape(h, node)))
}
