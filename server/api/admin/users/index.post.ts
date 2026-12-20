import type { AdminRole } from '~/types/database.types'

const VALID_ROLES: AdminRole[] = ['moderator', 'editor', 'superadmin']

export default defineEventHandler(async (event) => {
  const { supabaseAdmin } = await requireSuperAdmin(event)

  const body = await readBody<{
    email?: string
    password?: string
    role?: AdminRole
  }>(event)

  const email = body.email?.trim().toLowerCase()
  const password = body.password ?? ''
  const role = body.role ?? 'moderator'

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({ statusCode: 400, message: 'Укажите корректный email' })
  }
  if (password.length < 8) {
    throw createError({ statusCode: 400, message: 'Пароль должен быть не короче 8 символов' })
  }
  if (!VALID_ROLES.includes(role)) {
    throw createError({ statusCode: 400, message: 'Некорректная роль' })
  }

  const { data: existingAdmin } = await supabaseAdmin
    .from('admin_users')
    .select('id')
    .eq('email', email)
    .maybeSingle()

  if (existingAdmin) {
    throw createError({ statusCode: 409, message: 'Админ с таким email уже существует' })
  }

  const { data: created, error: authCreateError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (authCreateError) {
    if (authCreateError.message?.includes('already been registered')) {
      throw createError({ statusCode: 409, message: 'Пользователь с таким email уже есть в Auth. Свяжите вручную или используйте другой email.' })
    }
    throw createError({ statusCode: 400, message: authCreateError.message })
  }

  if (!created.user) {
    throw createError({ statusCode: 500, message: 'Не удалось создать пользователя' })
  }

  const { data: row, error: insertError } = await supabaseAdmin
    .from('admin_users')
    .insert({
      id: created.user.id,
      email,
      role,
      is_active: true,
    })
    .select('id, email, role, is_active, created_at')
    .single()

  if (insertError) {
    await supabaseAdmin.auth.admin.deleteUser(created.user.id)
    throw createError({ statusCode: 500, message: insertError.message })
  }

  return { item: row }
})