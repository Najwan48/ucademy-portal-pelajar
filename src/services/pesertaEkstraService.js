import api from "../config/api";

/**
 * Endpoint tambahan yang dipakai halaman-halaman Pelajar.
 * Response backend tidak seragam (ada yang `data.data`, ada yang `data`),
 * jadi semua normalisasi dilakukan di sini.
 */
export const pesertaEkstraService = {
  /** Kursus yang boleh dilihat tanpa login (mode guest). */
  getPublicKursus: async () => {
    const res = await api.get("/public/mata-kuliah");
    const payload = res.data.data ?? res.data;
    return Array.isArray(payload?.tersedia)
      ? payload.tersedia
      : Array.isArray(payload)
        ? payload
        : [];
  },

  getJadwalKelas: async () => {
    const res = await api.get("/mahasiswa/jadwal-kelas");
    const payload = res.data.data ?? res.data;
    return Array.isArray(payload) ? payload : [];
  },

  getNotifikasi: async () => {
    const res = await api.get("/notifikasi");
    const payload = res.data.data ?? res.data;
    const items = Array.isArray(payload?.data) ? payload.data : [];
    return { items, total: payload?.total ?? items.length };
  },

  markNotifikasiRead: async (id_notifikasi) => {
    const res = await api.put(`/notifikasi/${id_notifikasi}/read`);
    return res.data;
  },

  getPresensiPeserta: async (id_peserta) => {
    const res = await api.get(`/presensi/peserta/${id_peserta}`);
    const payload = res.data.data ?? res.data;
    return Array.isArray(payload) ? payload : [];
  },

  getSesi: async (id_sesi) => {
    const res = await api.get(`/sesi-pertemuan/${id_sesi}`);
    return res.data.data ?? res.data;
  },

  getMateriSesi: async (id_sesi) => {
    const res = await api.get(`/materi/sesi/${id_sesi}`);
    const payload = res.data.data ?? res.data;
    return Array.isArray(payload) ? payload : [];
  },

  getPresensiSaya: async (id_sesi) => {
    const res = await api.get(`/presensi/sesi/${id_sesi}/saya`);
    return res.data.data ?? res.data;
  },

  hadirSendiri: async (id_sesi) => {
    const res = await api.post("/presensi/hadir-sendiri", { id_sesi });
    return res.data;
  },

  /** Unduh semua file materi lewat URL publik yang diberikan backend. */
  downloadMateri: async (id_materi) => {
    const res = await api.get(`/materi/${id_materi}/download`);
    const urls = res.data.download_urls ?? [];
    for (const item of urls) {
      const response = await fetch(item.url, { mode: "cors" });
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = item.file.split("/").pop().replace(/^[a-f0-9-]+_/, "");
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    }
    return urls.length;
  },

  /**
   * Pencarian global Pelajar. Backend memakai operator `ilike` yang tidak
   * didukung SQLite lokal, jadi caller boleh fallback ke filter lokal.
   */
  search: async (keyword) => {
    const res = await api.get("/mahasiswa/search", { params: { q: keyword } });
    const payload = res.data.data ?? res.data;
    return {
      kursus: Array.isArray(payload?.mata_kuliah) ? payload.mata_kuliah : [],
      materi: Array.isArray(payload?.materi) ? payload.materi : [],
    };
  },
};
