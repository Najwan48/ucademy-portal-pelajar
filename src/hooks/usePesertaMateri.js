import { useEffect, useState } from "react";
import materiService from "../services/materiService";

const messageFrom = (err) =>
  err.response?.data?.message || "Materi belum dapat dimuat.";

export const usePesertaMateri = (idJadwal) => {
  const [materi, setMateri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!idJadwal) return;
    let active = true;

    const load = async () => {
      try {
        const data = await materiService.getByJadwal(idJadwal);
        if (active) setMateri(data);
      } catch (err) {
        if (active) setError(messageFrom(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, [idJadwal]);

  return { materi, loading, error };
};
