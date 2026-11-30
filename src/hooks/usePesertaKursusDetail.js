import { useEffect, useState } from "react";
import { pesertaKursusDetailService } from "../services/pesertaKursusDetailService";
import { pesertaKursusService } from "../services/pesertaKursusService";

const messageFrom = (err) =>
  err.response?.data?.message ||
  "Detail course belum dapat dimuat. Periksa koneksi lalu coba lagi.";

export const usePesertaKursusDetail = (idJadwal) => {
  const [detail, setDetail] = useState(null);
  const [sesi, setSesi] = useState([]);
  const [sudahTerdaftar, setSudahTerdaftar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [jadwal, daftarSesi, kursusData] = await Promise.all([
          pesertaKursusDetailService.getJadwal(idJadwal),
          pesertaKursusDetailService.getSesi(idJadwal),
          pesertaKursusService.getKursus(),
        ]);

        if (active) {
          setDetail(jadwal);
          setSesi(daftarSesi);
          const diambil = kursusData?.data?.diambil ?? [];
          setSudahTerdaftar(diambil.some((k) => k.id === idJadwal));
        }
      } catch (err) {
        if (active) setError(messageFrom(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [idJadwal]);

  return { detail, sesi, sudahTerdaftar, loading, error };
};
