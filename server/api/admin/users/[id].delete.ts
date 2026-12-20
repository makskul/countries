export default defineEventHandler(async (event) => {
  const { admin, supabaseAdmin } = await requireSuperAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, message: 'Missing id' })
  }

  if (id === admin.id) {
    throw createError({ statusCode: 400, message: 'Нельзя удалить свой аккаунт' })
  }

  const { data: target, error: fetchError } = await supabaseAdmin
    .from('admin_users')
    .select('id, role, is_active')
    .eq('id', id)
    .maybeSingle()

  if (fetchError || !target) {
    throw createError({ statusCode: 404, message: 'Админ не найден' })
  }

  if (target.role === 'superadmin' && target.is_active) {
    const { count } = await supabaseAdmin
      .from('admin_users')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'superadmin')
      .eq('is_active', true)
      .neq('id', id)

    if ((count ?? 0) < 1) {
      throw createError({ statusCode: 400, message: 'Нельзя удалить последнего активного суперадмина' })
    }
  }

  const { error: deleteRowError } = await supabaseAdmin
    .from('admin_users')
    .delete()
    .eq('id', id)

  if (deleteRowError) {
    throw createError({ statusCode: 500, message: deleteRowError.message })
  }

  const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(id)
  if (authDeleteError) {
    console.warn('[admin/users] auth delete failed:', authDeleteError.message)
  }

  return { ok: true }
})