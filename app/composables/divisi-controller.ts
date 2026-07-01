export interface Divisi {
  kode_divisi: string;
  nama_divisi: string;
  pimpinan_divisi: string;
}

export const useDivisiController = () => {
  const supabase = useSupabaseClient();

  const getDivisi = async (): Promise<Divisi[]> => {
    const { data, error } = await supabase
      .from("tbl_divisi")
      .select("kode_divisi, nama_divisi, pimpinan_divisi")
      .order("kode_divisi", { ascending: true });

    if (error) {
      throw error;
    }

    return data ?? [];
  };

  return {
    getDivisi,
  };
};
