<script setup lang="ts">
import type { AdminRole } from '~/types/database.types'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ robots: 'noindex, nofollow' })

type AdminUserItem = {
  id: string
  email: string
  role: AdminRole
  is_active: boolean
  created_at: string
}

const toast = useToast()
const createVisible = ref(false)
const createLoading = ref(false)
const form = reactive({
  email: '',
  password: '',
  role: 'moderator' as AdminRole,
})

const { data, pending, error, refresh } = await useAsyncData(
  'admin-users',
  () => useAdminFetch<{ items: AdminUserItem[] }>('/api/admin/users'),
)

const currentUserId = ref<string | null>(null)
try {
  const me = await useAdminFetch<{ user: { id: string } }>('/api/admin/me')
  currentUserId.value = me.user.id
} catch {
  // layout handles auth
}

async function openCreate() {
  form.email = ''
  form.password = ''
  form.role = 'moderator'
  createVisible.value = true
}

async function submitCreate() {
  createLoading.value = true
  try {
    await useAdminFetch('/api/admin/users', {
      method: 'POST',
      body: { ...form },
    })
    createVisible.value = false
    toast.add({ severity: 'success', summary: 'Администратор создан', life: 3000 })
    await refresh()
  } catch (e: unknown) {
    const err = e as { data?: { message?: string }; message?: string }
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail: err.data?.message ?? err.message ?? 'Не удалось создать',
      life: 5000,
    })
  } finally {
    createLoading.value = false
  }
}

async function changeRole(row: AdminUserItem, role: AdminRole) {
  if (row.role === role) return
  try {
    await useAdminFetch(`/api/admin/users/${row.id}`, {
      method: 'PATCH',
      body: { role },
    })
    toast.add({ severity: 'success', summary: 'Роль обновлена', life: 2500 })
    await refresh()
  } catch (e: unknown) {
    const err = e as { data?: { message?: string }; message?: string }
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail: err.data?.message ?? err.message ?? 'Не удалось обновить роль',
      life: 5000,
    })
  }
}

async function toggleActive(row: AdminUserItem) {
  const next = !row.is_active
  const label = next ? 'активирован' : 'деактивирован'
  try {
    await useAdminFetch(`/api/admin/users/${row.id}`, {
      method: 'PATCH',
      body: { is_active: next },
    })
    toast.add({ severity: 'success', summary: `Аккаунт ${label}`, life: 2500 })
    await refresh()
  } catch (e: unknown) {
    const err = e as { data?: { message?: string }; message?: string }
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail: err.data?.message ?? err.message ?? 'Не удалось изменить статус',
      life: 5000,
    })
  }
}

async function removeUser(row: AdminUserItem) {
  if (!confirm(`Удалить ${row.email} из админки? Auth-пользователь тоже будет удалён.`)) {
    return
  }
  try {
    await useAdminFetch(`/api/admin/users/${row.id}`, { method: 'DELETE' })
    toast.add({ severity: 'success', summary: 'Администратор удалён', life: 2500 })
    await refresh()
  } catch (e: unknown) {
    const err = e as { data?: { message?: string }; message?: string }
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail: err.data?.message ?? err.message ?? 'Не удалось удалить',
      life: 5000,
    })
  }
}
</script>

<template>
  <div>
    <AdminBreadcrumb :items="[{ label: 'Обзор', to: '/admin' }, { label: 'Администраторы' }]" />
    <h1 class="admin-page-title">Администраторы</h1>
    <p class="admin-page-lead">
      Учётные записи с доступом к админке. Пароль задаёт суперадмин при создании; сброс по email не настроен.
    </p>

    <div class="admin-toolbar">
      <Button label="Добавить" icon="pi pi-user-plus" @click="openCreate" />
      <Button v-if="error" label="Повторить" icon="pi pi-refresh" size="small" text @click="refresh()" />
    </div>

    <Message v-if="error" severity="error" :closable="false" class="mb-3">
      {{ (error as { data?: { message?: string } }).data?.message ?? error.message ?? 'Не удалось загрузить список' }}
    </Message>

    <div class="admin-card">
      <DataTable :value="data?.items ?? []" :loading="pending">
        <template #empty>
          <span v-if="!pending">Нет администраторов</span>
        </template>
        <Column field="email" header="Email" />
        <Column header="Роль" style="min-width: 160px">
          <template #body="{ data: row }">
            <Select
              :model-value="row.role"
              :options="ADMIN_ROLE_OPTIONS"
              option-label="label"
              option-value="value"
              :disabled="row.id === currentUserId"
              @update:model-value="changeRole(row, $event as AdminRole)"
            />
          </template>
        </Column>
        <Column header="Статус" style="width: 120px">
          <template #body="{ data: row }">
            <Tag
              :value="row.is_active ? 'Активен' : 'Выключен'"
              :severity="row.is_active ? 'success' : 'secondary'"
            />
          </template>
        </Column>
        <Column header="Создан" style="width: 140px">
          <template #body="{ data: row }">
            {{ formatAdminDate(row.created_at) }}
          </template>
        </Column>
        <Column header="Действия" style="width: 200px">
          <template #body="{ data: row }">
            <div class="flex gap-2 flex-wrap">
              <Button
                v-if="row.is_active"
                label="Выключить"
                size="small"
                severity="secondary"
                text
                :disabled="row.id === currentUserId"
                @click="toggleActive(row)"
              />
              <Button
                v-else
                label="Включить"
                size="small"
                text
                @click="toggleActive(row)"
              />
              <Button
                label="Удалить"
                size="small"
                severity="danger"
                text
                :disabled="row.id === currentUserId"
                @click="removeUser(row)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <Dialog v-model:visible="createVisible" modal header="Новый администратор" :style="{ width: '420px' }">
      <div class="flex flex-col gap-3">
        <div class="admin-form-field">
          <label for="new-email">Email</label>
          <InputText id="new-email" v-model="form.email" type="email" class="w-full" autocomplete="off" />
        </div>
        <div class="admin-form-field">
          <label for="new-password">Пароль</label>
          <Password
            id="new-password"
            v-model="form.password"
            class="w-full"
            input-class="w-full"
            :feedback="false"
            toggle-mask
            autocomplete="new-password"
          />
          <small class="text-muted">Минимум 8 символов</small>
        </div>
        <div class="admin-form-field">
          <label for="new-role">Роль</label>
          <Select
            id="new-role"
            v-model="form.role"
            :options="ADMIN_ROLE_OPTIONS"
            option-label="label"
            option-value="value"
            class="w-full"
          />
        </div>
      </div>
      <template #footer>
        <Button label="Отмена" severity="secondary" text @click="createVisible = false" />
        <Button label="Создать" :loading="createLoading" @click="submitCreate" />
      </template>
    </Dialog>
  </div>
</template>