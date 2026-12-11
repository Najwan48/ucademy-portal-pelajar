import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { usePesertaProgres } from "../../hooks/usePesertaProgres";
import sertifikatService from "../../services/sertifikatService";
import { EmptyPanel, Loading, Panel } from "../../components/mahasiswa/MobileUI";
import {
  CertificatePreview,
  unduhSertifikatPdf,
} from "../../components/mahasiswa/CertificatePreview";

export default function Sertifikat() {
  const { progres, loading: loadingProgres } = usePesertaProgres();
  const [daftar, setDaftar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    if (loadingProgres) return;
    let active = true;
    Promise.all(
      progres.map(async (item) => {
        try {
          const data = await sertifikatService.getByPeserta(item.id_peserta);
          return data.map((s) => ({
            ...s,
            course: item.title,
            dosen: item.dosen,
          }));
        } catch {
          return [];
        }
      }),
    ).then((hasil) => {
      if (active) {
        setDaftar(hasil.flat());
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [loadingProgres, progres]);

  const hasil = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return daftar;
    return daftar.filter((item) =>
      `${item.course} ${item.nomor_sertifikat} ${item.dosen || ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [daftar, keyword]);

  const unduh = async (item) => {
    try {
      if (item.file_url) {
        const res = await sertifikatService.download(item.id_sertifikat);
        if (res.data?.url) {
          window.open(res.data.url, "_blank", "noreferrer");
          return;
        }
      }
      unduhSertifikatPdf(item, item.course, item.dosen);
    } catch {
      unduhSertifikatPdf(item, item.course, item.dosen);
    }
  };

  const label = (item) => {
    const tipe = (item.tipe_sertifikat || "").toLowerCase();
    if (tipe.includes("kelulusan")) return "Kelulusan";
    if (tipe.includes("nilai")) return "Daftar Nilai";
    return "Pelatihan";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[16px] font-bold text-[#111827]">Daftar Sertifikat</h1>
        <Link
          to="/mahasiswa/sertifikat/verifikasi"
          className="rounded-lg bg-[#116E63] px-3 py-2 text-[13px] font-bold text-white shadow-[0_4px_8px_rgba(17,110,99,0.25)]"
        >
          Verifikasi
        </Link>
      </div>

      <div className="relative">
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari kursus atau pengajar..."
          aria-label="Cari kursus atau pengajar"
          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 pr-10 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
        />
        <Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" aria-hidden="true" />
      </div>

      <p className="text-[14px] font-medium text-[#4B5563]">
        Sertifikat Kursus yang Diselesaikan
      </p>

      {(loading || loadingProgres) && <Loading label="Memuat data..." />}
      {!loading && !loadingProgres && hasil.length === 0 && (
        <EmptyPanel title="Belum ada sertifikat diterbitkan." />
      )}

      {!loading && !loadingProgres && hasil.length > 0 && (
        <div className="mx-auto max-w-4xl space-y-6">
          {hasil.map((item) => (
            <Panel key={item.id_sertifikat} className="overflow-hidden p-0">
              <div className="p-4">
                <p className="text-[14px] font-bold text-[#111827]">
                  {`Sertifikat ${label(item)}`}
                </p>
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  {item.course} · {item.dosen || "-"}
                </p>
                <div className="mt-3">
                  <CertificatePreview
                    sertifikat={item}
                    course={item.course}
                    dosen={item.dosen}
                  />
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="text-[#6B7280]">Nomor Sertifikat</span>
                    <span className="font-semibold text-[#111827]">
                      {item.nomor_sertifikat}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="text-[#6B7280]">Tanggal terbit</span>
                    <span className="font-semibold text-[#111827]">
                      {item.tanggal_terbit
                        ? new Date(item.tanggal_terbit).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "-"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => unduh(item)}
                  className="mt-4 w-full border-t border-[#F3F4F6] bg-[#FAFAFA] py-3 text-[14px] font-semibold text-[#116E63]"
                >
                  Unduh Sertifikat
                </button>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
