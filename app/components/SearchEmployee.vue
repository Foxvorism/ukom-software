<script setup lang="ts">
const { searchPegawai } = usePegawaiController();
type SearchPegawaiResult = Awaited<ReturnType<typeof searchPegawai>>;

const nipQuery = ref("");

const { data, pending, error, refresh } =
  await useAsyncData<SearchPegawaiResult>(
    "search-pegawai",
    () => searchPegawai(nipQuery.value),
    {
      default: (): SearchPegawaiResult => [],
    },
  );

const selectedPegawai = computed(() => data.value?.[0] ?? null);
const formattedTanggalLahir = computed(() => {
  if (!selectedPegawai.value?.tanggal_lahir) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(new Date(selectedPegawai.value.tanggal_lahir));
});

const onSearch = async () => {
  await refresh();
};

type ExportRow = {
  nip: string;
  nama: string;
  alamat: string;
  tanggal_lahir: string;
  nama_divisi: string;
};

const getExportRow = (): ExportRow | null => {
  if (!selectedPegawai.value) {
    return null;
  }

  return {
    nip: selectedPegawai.value.nip,
    nama: selectedPegawai.value.nama,
    alamat: selectedPegawai.value.alamat,
    tanggal_lahir: formattedTanggalLahir.value,
    nama_divisi: selectedPegawai.value.nama_divisi,
  };
};

const loadScript = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src=\"${src}\"]`,
    );

    if (existingScript) {
      if (existingScript.dataset.loaded === "true") {
        resolve();
        return;
      }

      existingScript.addEventListener("load", () => resolve(), { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error(`Gagal memuat ${src}`)),
        {
          once: true,
        },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener("load", () => {
      script.dataset.loaded = "true";
      resolve();
    });
    script.addEventListener("error", () =>
      reject(new Error(`Gagal memuat ${src}`)),
    );
    document.head.appendChild(script);
  });
};

const downloadPdf = async () => {
  const exportRow = getExportRow();

  if (!exportRow) {
    return;
  }

  await loadScript(
    "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js",
  );
  await loadScript(
    "https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js",
  );

  const jsPdfModule = (
    window as Window & {
      jspdf?: {
        jsPDF: new () => {
          text: (value: string, x: number, y: number) => void;
          save: (fileName: string) => void;
        };
      };
    }
  ).jspdf;

  if (!jsPdfModule?.jsPDF) {
    throw new Error("Library PDF tidak tersedia");
  }

  const doc = new jsPdfModule.jsPDF();
  const docWithTable = doc as unknown as {
    text: (value: string, x: number, y: number) => void;
    autoTable: (options: {
      startY?: number;
      head: string[][];
      body: string[][];
    }) => void;
    save: (fileName: string) => void;
  };

  docWithTable.text("Hasil Pencarian Pegawai", 14, 16);
  docWithTable.autoTable({
    startY: 22,
    head: [["NIP", "Nama", "Alamat", "Tanggal Lahir", "Divisi"]],
    body: [
      [
        exportRow.nip,
        exportRow.nama,
        exportRow.alamat,
        exportRow.tanggal_lahir,
        exportRow.nama_divisi,
      ],
    ],
  });

  docWithTable.save(`pegawai-${exportRow.nip}.pdf`);
};

const downloadExcel = async () => {
  const exportRow = getExportRow();

  if (!exportRow) {
    return;
  }

  await loadScript(
    "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
  );

  const xlsxModule = (
    window as Window & {
      XLSX?: {
        utils: {
          json_to_sheet: (rows: ExportRow[]) => unknown;
          book_new: () => unknown;
          book_append_sheet: (
            workbook: unknown,
            worksheet: unknown,
            sheetName: string,
          ) => void;
        };
        writeFile: (workbook: unknown, fileName: string) => void;
      };
    }
  ).XLSX;

  if (!xlsxModule) {
    throw new Error("Library Excel tidak tersedia");
  }

  const worksheet = xlsxModule.utils.json_to_sheet([
    {
      "nip": exportRow.nip,
      "nama": exportRow.nama,
      "alamat": exportRow.alamat,
      "tanggal_lahir": exportRow.tanggal_lahir,
      "nama_divisi": exportRow.nama_divisi,
    },
  ]);
  const workbook = xlsxModule.utils.book_new();
  xlsxModule.utils.book_append_sheet(workbook, worksheet, "Pegawai");
  xlsxModule.writeFile(workbook, `pegawai-${exportRow.nip}.xlsx`);
};
</script>

<template>
  <div class="flex gap-5 mb-5">
    <UFormField
      orientation="horizontal"
      label="Masukan NIP"
      class="justify-start gap-5"
    >
      <UInput
        v-model="nipQuery"
        placeholder="Contoh: 11234"
        class="w-full"
        @keyup.enter="onSearch"
      />
    </UFormField>

    <UButton
      class="px-5 flex justify-center items-center"
      :loading="pending"
      @click="onSearch"
    >
      Cari
    </UButton>
  </div>

  <UAlert
    v-if="error"
    color="error"
    variant="soft"
    title="Gagal mencari pegawai"
    :description="error.message"
  />

  <UCard title="Hasil Pencarian Pegawai" class="w-full">
    <UForm class="flex flex-col gap-4 mb-4">
      <UFormField label="Nama Pegawai" class="justify-start gap-10">
        <UInput
          :model-value="selectedPegawai?.nama ?? '-'"
          class="w-full"
          readonly
        />
      </UFormField>
      <UFormField label="Alamat" class="justify-start gap-10">
        <UInput
          :model-value="selectedPegawai?.alamat ?? '-'"
          class="w-full"
          readonly
        />
      </UFormField>
      <UFormField label="Tanggal Lahir" class="justify-start gap-10">
        <UInput :model-value="formattedTanggalLahir" class="w-full" readonly />
      </UFormField>
      <UFormField label="Divisi" class="justify-start gap-10">
        <UInput
          :model-value="selectedPegawai?.nama_divisi ?? '-'"
          class="w-full"
          readonly
        />
      </UFormField>
    </UForm>

    <div class="flex gap-5 w-full">
      <UButton
        class="w-full flex justify-center items-center"
        :disabled="!selectedPegawai"
        @click="downloadPdf"
      >
        Unduh PDF
      </UButton>
      <UButton
        class="w-full flex justify-center items-center"
        :disabled="!selectedPegawai"
        @click="downloadExcel"
      >
        Unduh Excel
      </UButton>
    </div>
  </UCard>
</template>
