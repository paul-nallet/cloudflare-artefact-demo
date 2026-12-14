import type { Role } from '../../src/domain/accounts.ts'

export const roleLabels: Record<Role, string> = { admin: 'Administrateur', member: 'Membre' }
export const roleOptions = (['admin', 'member'] as const).map(value => {
  return {
    value,
    label: roleLabels[value],
  }
})
