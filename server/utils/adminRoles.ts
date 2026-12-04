import type { AdminRole } from '~/types/database.types'

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  moderator: 'Модератор',
  editor: 'Редактор',
  superadmin: 'Суперадмин',
}

export const ADMIN_ROLE_OPTIONS: { value: AdminRole; label: string }[] = (
  ['moderator', 'editor', 'superadmin'] as const
).map(value => ({ value, label: ADMIN_ROLE_LABELS[value] }))

export function canAccessEditorFeatures(role: AdminRole | string | null | undefined): boolean {
  return role === 'editor' || role === 'superadmin'
}

export function isSuperadmin(role: AdminRole | string | null | undefined): boolean {
  return role === 'superadmin'
}