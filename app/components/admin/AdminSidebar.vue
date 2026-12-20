<script setup lang="ts">
const adminRole = inject<Ref<string | null>>('adminRole', ref(null))

const isEditor = computed(() => canAccessEditorFeatures(adminRole.value))
const showUserAdmin = computed(() => isSuperadmin(adminRole.value))
</script>

<template>
  <nav class="admin-nav">
    <NuxtLink to="/admin" class="admin-nav-link">
      <i class="pi pi-chart-bar" /> Обзор
    </NuxtLink>

    <template v-if="isEditor">
      <div class="admin-nav-group">Контент</div>
      <NuxtLink to="/admin/countries" class="admin-nav-link">
        <i class="pi pi-globe" /> Страны и статьи
      </NuxtLink>
      <NuxtLink to="/admin/cities" class="admin-nav-link">
        <i class="pi pi-map-marker" /> Города
      </NuxtLink>
      <NuxtLink to="/admin/posts" class="admin-nav-link">
        <i class="pi pi-book" /> Блог
      </NuxtLink>
    </template>

    <div class="admin-nav-group">Модерация</div>
    <NuxtLink to="/admin/reviews" class="admin-nav-link">
      <i class="pi pi-comments" /> Отзывы
    </NuxtLink>
    <NuxtLink to="/admin/moderation-log" class="admin-nav-link">
      <i class="pi pi-history" /> Журнал изменений
    </NuxtLink>

    <template v-if="isEditor">
      <div class="admin-nav-group">Прочее</div>
      <NuxtLink to="/admin/leads" class="admin-nav-link">
        <i class="pi pi-inbox" /> Лиды
      </NuxtLink>
      <NuxtLink to="/admin/newsletter" class="admin-nav-link">
        <i class="pi pi-envelope" /> Рассылка
      </NuxtLink>
      <NuxtLink to="/admin/partners" class="admin-nav-link">
        <i class="pi pi-link" /> Партнёрки
      </NuxtLink>
    </template>

    <template v-if="showUserAdmin">
      <div class="admin-nav-group">Доступ</div>
      <NuxtLink to="/admin/users" class="admin-nav-link">
        <i class="pi pi-users" /> Администраторы
      </NuxtLink>
    </template>
  </nav>
</template>
