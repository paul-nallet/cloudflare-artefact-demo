import test from 'node:test'
import assert from 'node:assert/strict'

import {
  appointmentInstant,
  excelCell,
  isCivilDate,
  isLocalDateTime,
  monday,
  parisDate,
  toTSV,
} from '../src/domain/rules.ts'

test('dates civiles, semaines et changement d’heure Europe/Paris', () => {
  assert.equal(isCivilDate('2026-02-30'), false)
  assert.equal(isCivilDate('2026-13-01'), false)
  assert.equal(isLocalDateTime('2026-03-29T03:30'), true)
  assert.equal(isLocalDateTime('2026-02-30T03:30'), false)
  assert.equal(monday('2026-01-04'), '2025-12-29')
  assert.equal(appointmentInstant('2026-03-29T03:30'), '2026-03-29T01:30:00.000Z')
  assert.equal(appointmentInstant('2026-03-29T02:30'), undefined)
  assert.equal(appointmentInstant('2026-10-25T02:30'), undefined)
  assert.equal(parisDate('2026-10-08T22:30:00.000Z'), '2026-10-09')
})
test('collage Excel sans formule, tabulation interne ni ligne supplémentaire', () => {
  for (const value of ['=1', ' +2', '-3', '@SUM(A1)']) assert.equal(excelCell(value), "'" + value)
  assert.equal(
    toTSV([
      ['Nom', 'Commentaire'],
      ['Élodie', 'une\nligne\tet une autre'],
    ]),
    'Nom\tCommentaire\r\nÉlodie\tune ligne et une autre',
  )
})
