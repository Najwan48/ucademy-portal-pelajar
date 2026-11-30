import { useEffect, useState } from "react";
import { pesertaProgresService } from "../services/pesertaProgresService";

const msgFrom = (err) =>
  err.response?.data?.message || "Progres belum dapat dimuat.";

export const usePesertaProgres = () => {
  const [progres, setProgres] = useState([]);
  const [nilai, setNilai] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [p, n] = await Promise.all([
          pesertaProgresService.getProgres(),
          pesertaProgresService.getNilai(),
        ]);
        if (active) { setProgres(p); setNilai(n); }
      } catch (err) {
        if (active) setError(msgFrom(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, []);

  return { progres, nilai, loading, error };
};
