import api from "../config/api";

export const pesertaProgresService = {
  getProgres: async () => {
    const res = await api.get("/mahasiswa/progress-belajar");
    return res.data.data ?? [];
  },

  getNilai: async () => {
    const res = await api.get("/mahasiswa/nilai");
    return res.data.data ?? [];
  },
};
