const LOGIN_MESSAGE_RU: Record<string, string> = {
  'Email and password required': 'Укажите email и пароль',
  'Invalid credentials': 'Неверный email или пароль',
  'Invalid login credentials': 'Неверный email или пароль',
  'Not an admin user': 'Этот аккаунт не имеет доступа к админке',
  'Admin account is deactivated': 'Аккаунт деактивирован. Обратитесь к суперадмину.',
  'Too many login attempts': 'Слишком много попыток входа. Подождите около 15 минут и попробуйте снова.',
}

export function adminLoginMessageRu(message: string | undefined, statusCode?: number): string {
  if (statusCode === 429) {
    return LOGIN_MESSAGE_RU['Too many login attempts']
  }
  if (!message) {
    return 'Не удалось войти. Проверьте данные и попробуйте снова.'
  }
  const mapped = LOGIN_MESSAGE_RU[message]
  return mapped ?? message
}