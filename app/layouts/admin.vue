<script setup lang="ts">
import type { AdminRole } from '~/types/database.types'

const adminProfile = ref<{ user: { email?: string }; admin: { role: AdminRole } } | null>(null)
const adminRole = computed(() => adminProfile.value?.admin?.role ?? null)
const roleLabel = computed(() => {
  const role = adminRole.value
  return role ? ADMIN_ROLE_LABELS[role] : ''
})
provide('adminRole', adminRole)

const client = useSupabaseClient()

try {
  adminProfile.value = await useAdminFetch('/api/admin/me')
} catch {
  adminProfile.value = null
  try {
    await client.auth.signOut()
  } catch {
    // ignore
  }
  await navigateTo('/admin/login')
}

async function logout() {
  try {
    await useAdminFetch('/api/admin/logout', { method: 'POST' })
  } catch {
    // still clear client session
  }
  await client.auth.signOut()
  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="admin-layout">
    <aside class="admin-sidebar">
      <div class="admin-sidebar-brand">Triplandr Admin</div>
      <AdminSidebar />
      <div class="admin-sidebar-footer">
        <Button label="Выйти" severity="secondary" size="small" text @click="logout" />
      </div>
    </aside>
    <div class="admin-content">
      <header v-if="adminProfile" class="admin-topbar">
        <div class="admin-topbar-user">
          <span class="admin-topbar-email">{{ adminProfile.user.email }}</span>
          <Tag v-if="roleLabel" :value="roleLabel" severity="secondary" />
        </div>
      </header>
      <main class="admin-main">
        <slot />
      </main>
    </div>
    <Toast />
  </div>
</template>

<style>
@import '~/assets/styles/admin.css';
</style>
