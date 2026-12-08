import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Download, Search, ShieldCheck } from "lucide-react";
import { usePesertaProgres } from "../../hooks/usePesertaProgres";
import sertifikatService from "../../services/sertifikatService";
import {
  Card,
  EmptyState,
  LoadingState,
  PageIntro,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

export default function Sertifikat() {
  const { progres, loading: loadingProgres } = usePesertaProgres();
  const [sertifikat, setSertifikat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    if (loadingProgres || progres.length === 0) {
      setLoading(false);
      return;
    }
    let active = true;
    Promise.all(
      progres.map(async (item) => {
        try {
          const data = await sertifikatService.getByPeserta(item.id_peserta);
          return data.map((s) => ({ ...s, course: item.title }));
        } catch {
          return [];
        }
      }),
    )
      .then((hasil) => active && setSertifikat(hasil.flat()))
      .catch(() => active && setError("Sertifikat belum dapat dimuat."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [loadingProgres, progres]);

  const hasil = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return sertifikat;
    return sertifikat.filter((item) =>
      `${item.nomor_sertifikat} ${item.course}`.toLowerCase().includes(q),
    );
  }, [keyword, sertifikat]);

  const unduh = async (item) => {
    try {
      const res = await sertifikatService.download(item.id_sertifikat);
      if (res.data?.url) window.open(res.data.url, "_blank", "noreferrer");
      else setError("File sertifikat belum tersedia.");
    } catch {
      setError("File sertifikat belum tersedia.");
    }
  };

  return (
    <div className="space-y-6">
      <PageIntro
        title="Sertifikat"
        description="Sertifikat course yang sudah kamu selesaikan."
        action={
          <Link
            to="/mahasiswa/sertifikat/verifikasi"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#167A61] px-4 py-2 text-[12px] font-bold text-[#0E5C46] transition hover:bg-[#EAF2EE]"
          >
            <ShieldCheck size={15} aria-hidden="true" />
            Verifikasi sertifikat
          </Link>
        }
      />

      {sertifikat.length > 0 && (
        <div className="relative">
          <Search
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Cari nomor sertifikat atau course..."
            aria-label="Cari sertifikat"
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
          />
        </div>
      )}

      {(loading || loadingProgres) && <LoadingState label="Memuat sertifikat..." />}
      {error && <p className="text-[13px] text-red-600">{error}</p>}

      {!loading && !loadingProgres && hasil.length === 0 && (
        <Card>
          <EmptyState
            icon={Award}
            title="Belum ada sertifikat"
            description="Sertifikat akan diterbitkan setelah course selesai dan kelayakan kamu diverifikasi pengajar."
          />
        </Card>
      )}

      {!loading && !loadingProgres && hasil.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {hasil.map((item) => (
            <Card key={item.id_sertifikat} className="flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#0E5C46]">
                  <Award size={20} aria-hidden="true" />
                </div>
                <span className="rounded-full bg-[#D1FAE5] px-2.5 py-1 text-[11px] font-bold text-[#065F46]">
                  LULUS
                </span>
              </div>
              <h2 className="mt-4 text-[15px] font-bold text-[#1E293B]">
                {item.course}
              </h2>
              <p className="mt-1 text-[12px] text-[#64748B]">
                {item.peserta?.mahasiswa?.nama_lengkap || item.nama_peserta || "-"}
              </p>
              <dl className="mt-4 space-y-1.5 text-[12px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B]">Nomor sertifikat</dt>
                  <dd className="font-bold text-[#1E293B]">
                    {item.nomor_sertifikat}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B]">Tanggal terbit</dt>
                  <dd className="font-bold text-[#1E293B]">
                    {formatTanggal(item.tanggal_terbit)}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => unduh(item)}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0E5C46] px-4 py-2.5 text-[12px] font-bold text-white transition hover:bg-[#0A4736]"
              >
                <Download size={14} aria-hidden="true" />
                Unduh sertifikat
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
