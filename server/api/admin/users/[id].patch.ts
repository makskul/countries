import type { AdminRole } from '~/types/database.types'

const VALID_ROLES: AdminRole[] = ['moderator', 'editor', 'superadmin']

export default defineEventHandler(async (event) => {
  const { admin, supabaseAdmin } = await requireSuperAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, message: 'Missing id' })
  }

  const body = await readBody<{
    role?: AdminRole
    is_active?: boolean
  }>(event)

  if (body.role !== undefined && !VALID_ROLES.includes(body.role)) {
    throw createError({ statusCode: 400, message: 'Некорректная роль' })
  }
  if (body.role === undefined && body.is_active === undefined) {
    throw createError({ statusCode: 400, message: 'Нечего обновлять' })
  }

  const { data: target, error: fetchError } = await supabaseAdmin
    .from('admin_users')
    .select('id, role, is_active')
    .eq('id', id)
    .maybeSingle()

  if (fetchError || !target) {
    throw createError({ statusCode: 404, message: 'Админ не найден' })
  }

  if (body.is_active === false && id === admin.id) {
    throw createError({ statusCode: 400, message: 'Нельзя деактивировать свой аккаунт' })
  }

  const removingActiveSuperadmin =
    target.role === 'superadmin'
    && target.is_active
    && ((body.role !== undefined && body.role !== 'superadmin') || body.is_active === false)

  if (removingActiveSuperadmin) {
    const { count } = await supabaseAdmin
      .from('admin_users')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'superadmin')
      .eq('is_active', true)
      .neq('id', id)

    if ((count ?? 0) < 1) {
      throw createError({ statusCode: 400, message: 'Нельзя убрать последнего активного суперадмина' })
    }
  }

  const patch: { role?: AdminRole; is_active?: boolean } = {}
  if (body.role !== undefined) patch.role = body.role
  if (body.is_active !== undefined) patch.is_active = body.is_active

  const { data: row, error: updateError } = await supabaseAdmin
    .from('admin_users')
    .update(patch)
    .eq('id', id)
    .select('id, email, role, is_active, created_at')
    .single()

  if (updateError) {
    throw createError({ statusCode: 500, message: updateError.message })
  }

  return { item: row }
})