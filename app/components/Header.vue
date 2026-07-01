<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";

const route = useRoute();

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: "Cari Pegawai",
    to: "/search-employee",
    active: route.path.startsWith("/search-employee"),
  },
  {
    label: "Tabel Pegawai",
    to: "/employees",
    active: route.path.startsWith("/employees"),
  },
  {
    label: "Tabel Divisi",
    to: "/departments",
    active: route.path.startsWith("/departments"),
  },
  {
    label: "Tabel Presensi",
    to: "/attendance",
    active: route.path.startsWith("/attendance"),
  },
]);
</script>

<template>
  <UHeader>
    <template #title>
      <h1 class="text-2xl font-bold text-gray-800 dark:text-gray-200">
        Ukom Software
      </h1>
    </template>

    <UNavigationMenu :items="items" />

    <template #right>
      <UColorModeButton />
    </template>
  </UHeader>
</template>
