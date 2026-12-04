import type { AdminRole } from '~/types/database.types'

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  moderator: 'Модератор',
  editor: 'Редактор',
  superadmin: 'Суперадмин',
}

export const ADMIN_ROLE_OPTIONS: { value: AdminRole; label: string }[] = (
  ['moderator', 'editor', 'superadmin'] as const
).map(value => ({ value, label: ADMIN_ROLE_LABELS[value] }))

export function canAccessEditorFeatures(role: string | null | undefined): boolean {
  return role === 'editor' || role === 'superadmin'
}

export function isSuperadmin(role: string | null | undefined): boolean {
  return role === 'superadmin'
}

export function adminLoginErrorRu(err: unknown): string {
  const e = err as {
    statusCode?: number
    data?: { message?: string; statusMessage?: string }
    message?: string
  }
  const msg = e.data?.message ?? e.data?.statusMessage ?? e.message
  if (e.statusCode === 429) {
    return 'Слишком много попыток входа. Подождите около 15 минут и попробуйте снова.'
  }
  if (!msg) return 'Не удалось войти. Проверьте данные и попробуйте снова.'
  const map: Record<string, string> = {
    'Email and password required': 'Укажите email и пароль',
    'Invalid credentials': 'Неверный email или пароль',
    'Invalid login credentials': 'Неверный email или пароль',
    'Not an admin user': 'Этот аккаунт не имеет доступа к админке',
    'Admin account is deactivated': 'Аккаунт деактивирован. Обратитесь к суперадмину.',
    'Too many login attempts': 'Слишком много попыток входа. Подождите около 15 минут и попробуйте снова.',
  }
  return map[msg] ?? msg
}