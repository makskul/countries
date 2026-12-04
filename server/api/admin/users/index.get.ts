export default defineEventHandler(async (event) => {
  const { supabaseAdmin } = await requireSuperAdmin(event)

  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .select('id, email, role, is_active, created_at')
    .order('created_at', { ascending: true })

  if (error) {
    throw createError({ statusCode: 500, message: error.message })
  }

  return { items: data ?? [] }
})