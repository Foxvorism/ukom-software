<script setup lang="ts">
const { getPegawai } = usePegawaiController();

const columns = [
  {
    accessorKey: "nip",
    header: "NIP",
  },
  {
    accessorKey: "nama",
    header: "Nama",
  },
  {
    accessorKey: "alamat",
    header: "Alamat",
  },
  {
    accessorKey: "tanggal_lahir",
    header: "Tanggal Lahir",
  },
  {
    accessorKey: "nama_divisi",
    header: "Divisi",
  },
];

const { data, pending, error } = await useAsyncData("pegawai", getPegawai);

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(new Date(value));
</script>

<template>
  <UAlert
    v-if="error"
    color="error"
    variant="soft"
    title="Gagal memuat data pegawai"
    :description="error.message"
    class="mb-4"
  />

  <UTable
    :data="data ?? []"
    :columns="columns"
    :loading="pending"
    class="flex-1"
  >
    <template #tanggal_lahir-cell="{ cell }">
      {{ formatDate(String(cell.getValue())) }}
    </template>
  </UTable>
</template>
