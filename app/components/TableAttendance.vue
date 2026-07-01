<script setup lang="ts">
const { getPresensi } = usePresensiController();

const columns = [
  {
    accessorKey: "nip",
    header: "NIP",
  },
  {
    accessorKey: "nama_pegawai",
    header: "Nama Pegawai",
  },
  {
    accessorKey: "jam_masuk",
    header: "Jam Masuk",
  },
  {
    accessorKey: "jam_pulang",
    header: "Jam Pulang",
  },
];

const { data, pending, error } = await useAsyncData("presensi", getPresensi);
</script>

<template>
  <UAlert
    v-if="error"
    color="error"
    variant="soft"
    title="Gagal memuat data presensi"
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
