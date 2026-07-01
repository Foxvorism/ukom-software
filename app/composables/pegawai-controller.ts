export interface Pegawai {
  nip: string;
  nama: string;
  alamat: string;
  tanggal_lahir: string;
  kode_divisi: string;
  nama_divisi: string;
}

interface PegawaiRow {
  nip: string;
  nama: string;
  alamat: string;
  tanggal_lahir: string;
  kode_divisi: string;
  divisi: {
    nama_divisi: string;
  } | null;
}

const mapPegawaiRows = (rows: PegawaiRow[]): Pegawai[] => {
  return rows.map((pegawaiRow) => {
    return {
      nip: pegawaiRow.nip,
      nama: pegawaiRow.nama,
      alamat: pegawaiRow.alamat,
      tanggal_lahir: pegawaiRow.tanggal_lahir,
      kode_divisi: pegawaiRow.kode_divisi,
      nama_divisi: pegawaiRow.divisi?.nama_divisi ?? "-",
    };
  });
};

export const usePegawaiController = () => {
  const supabase = useSupabaseClient();

  const getPegawai = async (): Promise<Pegawai[]> => {
    const { data, error } = await supabase
      .from("tbl_pegawai")
      .select(
        "nip, nama, alamat, tanggal_lahir, kode_divisi, divisi:tbl_divisi(nama_divisi)",
      )
      .order("nip", { ascending: true });

    if (error) {
      throw error;
    }

    return mapPegawaiRows((data ?? []) as PegawaiRow[]);
  };

  const searchPegawai = async (query: string): Promise<Pegawai[]> => {
    const nipQuery = query.trim();

    if (!nipQuery) {
      return [];
    }

    const { data, error } = await supabase
      .from("tbl_pegawai")
      .select(
        "nip, nama, alamat, tanggal_lahir, kode_divisi, divisi:tbl_divisi(nama_divisi)",
      )
      .ilike("nip", `%${nipQuery}%`)
      .order("nip", { ascending: true });

    if (error) {
      throw error;
    }

    return mapPegawaiRows((data ?? []) as PegawaiRow[]);
  };

  return {
    getPegawai,
    searchPegawai,
  };
};
