import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  try {
    checkLoginRateLimit(ip)
  } catch (e) {
    const err = e as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 429,
      message: adminLoginMessageRu(err.message, err.statusCode),
    })
  }

  const body = await readBody<{ email?: string; password?: string }>(event)
  if (!body.email || !body.password) {
    throw createError({
      statusCode: 400,
      message: adminLoginMessageRu('Email and password required'),
    })
  }

  const client = await serverSupabaseClient(event)
  const { data, error } = await client.auth.signInWithPassword({
    email: body.email.trim(),
    password: body.password,
  })

  if (error || !data.user) {
    const raw = error?.message ?? 'Invalid credentials'
    throw createError({
      statusCode: 401,
      message: adminLoginMessageRu(raw.includes('Invalid') ? 'Invalid credentials' : raw),
    })
  }

  const config = useRuntimeConfig()
  const { createClient } = await import('@supabase/supabase-js')
  const supabaseAdmin = createClient(config.public.supabaseUrl, config.supabaseServiceKey)
  const { data: admin } = await supabaseAdmin
    .from('admin_users')
    .select('id, is_active')
    .eq('id', data.user.id)
    .single()

  if (!admin) {
    await client.auth.signOut()
    throw createError({
      statusCode: 403,
      message: adminLoginMessageRu('Not an admin user'),
    })
  }

  if (admin.is_active === false) {
    await client.auth.signOut()
    throw createError({
      statusCode: 403,
      message: adminLoginMessageRu('Admin account is deactivated'),
    })
  }

  return { ok: true, email: data.user.email }
})
