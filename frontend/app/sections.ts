import { Home01Icon, Layers01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'

export const navGroups = [
  { id: 'home', title: 'Accueil', isHeaderHidden: true },
  { id: 'admin', title: 'Administration', isHeaderHidden: false },
] as const

export const sectionPages: Partial<
  Record<string, readonly { id: string; label: string; adminOnly?: boolean | undefined }[]>
> = {}

export const sections = [
  {
    id: 'overview',
    group: 'home',
    label: 'Accueil',
    icon: Home01Icon,
    adminOnly: false,
    description: 'Point de départ de l’application.',
  },
  {
    id: 'workspaces',
    group: 'admin',
    label: 'Espaces de travail',
    icon: Layers01Icon,
    adminOnly: false,
    description: 'Changer d’espace, en créer un nouveau ou renommer l’espace courant.',
  },
  {
    id: 'team',
    group: 'admin',
    label: 'Équipe',
    icon: UserGroupIcon,
    adminOnly: true,
    description: 'Membres, rôles et invitations de l’espace de travail.',
  },
] as const
