<script setup lang="ts">
const { getDivisi } = useDivisiController();

const columns = [
  {
    accessorKey: "kode_divisi",
    header: "Kode Divisi",
  },
  {
    accessorKey: "nama_divisi",
    header: "Nama Divisi",
  },
  {
    accessorKey: "pimpinan_divisi",
    header: "Pimpinan Divisi",
  },
];

const { data, pending, error } = await useAsyncData("divisi", getDivisi);
</script>

<template>
  <UAlert
    v-if="error"
    color="error"
    variant="soft"
    title="Gagal memuat data divisi"
    :description="error.message"
    class="mb-4"
  />

  <UTable
    :data="data ?? []"
    :columns="columns"
    :loading="pending"
    class="flex-1"
  />
</template>
