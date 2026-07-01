export interface Presensi {
  nip: string;
  nama_pegawai: string;
  jam_masuk: string;
  jam_pulang: string;
}

interface PresensiRow {
  nip: string;
  jam_masuk: string;
  jam_pulang: string;
  pegawai: {
    nama: string;
  } | null;
}

export const usePresensiController = () => {
  const supabase = useSupabaseClient();

  const getPresensi = async (): Promise<Presensi[]> => {
    const { data, error } = await supabase
      .from("tbl_presensi")
      .select("nip, jam_masuk, jam_pulang, pegawai:tbl_pegawai(nama)")
      .order("nip", { ascending: true });

    if (error) {
      throw Error;
    }

    return (data ?? []).map((row) => {
      const presensiRow = row as PresensiRow;

      return {
        nip: presensiRow.nip,
        nama_pegawai: presensiRow.pegawai?.nama ?? "-",
        jam_masuk: presensiRow.jam_masuk,
        jam_pulang: presensiRow.jam_pulang,
      };
    });
  };

  return {
    getPresensi,
  };
};
