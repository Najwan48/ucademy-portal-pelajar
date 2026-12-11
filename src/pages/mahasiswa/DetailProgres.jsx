import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { usePesertaProgres } from "../../hooks/usePesertaProgres";
import tugasService from "../../services/tugasService";
import sertifikatService from "../../services/sertifikatService";
import { EmptyPanel, Loading, Panel } from "../../components/mahasiswa/MobileUI";
import {
  CertificatePreview,
  unduhSertifikatPdf,
} from "../../components/mahasiswa/CertificatePreview";

export default function DetailProgres() {
  const { idJadwal } = useParams();
  const { progres, loading: loadingProgres } = usePesertaProgres();
  const [tugas, setTugas] = useState([]);
  const [sertifikat, setSertifikat] = useState([]);
  const [loading, setLoading] = useState(true);
  const item = progres.find((p) => p.id === idJadwal);

  useEffect(() => {
    if (loadingProgres || !item) return;
    let active = true;
    Promise.all([
      tugasService.getByJadwal(idJadwal).catch(() => []),
      sertifikatService.getByPeserta(item.id_peserta).catch(() => []),
    ]).then(([daftarTugas, daftarSertifikat]) => {
      if (active) {
        setTugas(daftarTugas);
        setSertifikat(daftarSertifikat);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [loadingProgres, item, idJadwal]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Link to="/mahasiswa/progres" aria-label="Kembali">
          <ChevronDown size={20} className="rotate-90 text-[#111827]" aria-hidden="true" />
        </Link>
        <h1 className="text-[16px] font-bold text-[#111827]">Progress belajar kamu</h1>
      </div>

      {(loadingProgres || loading) && <Loading label="Memuat data..." />}

      {!loadingProgres && item && (
        <>
          <div className="flex rounded-xl bg-[#116E63] p-4 text-white shadow-[0_4px_8px_rgba(17,110,99,0.2)]">
            <div className="flex-1">
              <p className="text-[12px] text-[#E2E8F0]">Absensi</p>
              <p className="mt-1 text-[14px] font-bold">
                {item.absensi_current} / {item.absensi_total}
              </p>
            </div>
            <div className="mx-3 w-px bg-white/20" />
            <div className="flex-1">
              <p className="text-[12px] text-[#E2E8F0]">Tugas &amp; Kuis selesai</p>
              <p className="mt-1 text-[14px] font-bold">
                {item.tugas_current} / {item.tugas_total}
              </p>
            </div>
          </div>

          <section>
            <h2 className="mb-3 text-[18px] font-semibold text-[#111827]">Nilai tugas kamu</h2>
            {tugas.length === 0 ? (
              <EmptyPanel title="Belum ada data tugas." />
            ) : (
              <div className="space-y-3">
                {tugas.map((t, index) => (
                  <Panel key={t.id}>
                    <p className="text-[14px] font-bold text-[#111827]">
                      {t.judul_tugas || `Tugas ${index + 1}`}
                    </p>
                    <p className="mt-1 text-[14px] text-[#4B5563]">
                      {t.deskripsi_tugas || "-"}
                    </p>
                    <div className="mt-3 flex items-center justify-between rounded-lg bg-[#F3F4F6] p-3">
                      <span className="text-[13px] text-[#E2E8F0]">Nilai kamu</span>
                      <span className="text-[20px] font-bold text-white">
                        {t.nilai != null ? Math.ceil(Number(t.nilai)) : "-"}
                      </span>
                    </div>
                  </Panel>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-[18px] font-semibold text-[#111827]">Sertifikat kamu</h2>
            {sertifikat.length === 0 ? (
              <EmptyPanel title="Belum ada sertifikat." />
            ) : (
              <div className="space-y-3">
                {sertifikat.map((s) => (
                  <Panel key={s.id_sertifikat} className="overflow-hidden p-0">
                    <div className="p-4">
                      <CertificatePreview
                        sertifikat={s}
                        course={item.title}
                        dosen={item.dosen}
                      />
                      <p className="text-[14px] font-bold text-[#111827]">
                        Sertifikat Pelatihan
                      </p>
                      <div className="mt-3 space-y-1.5 text-[13px]">
                        <div className="flex justify-between gap-3">
                          <span className="text-[#6B7280]">Nomor Sertifikat</span>
                          <span className="font-semibold">{s.nomor_sertifikat}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-[#6B7280]">Tanggal terbit</span>
                          <span className="font-semibold">
                            {s.tanggal_terbit
                              ? new Date(s.tanggal_terbit).toLocaleDateString("id-ID", {
                                  day: "numeric", month: "long", year: "numeric",
                                })
                              : "-"}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            if (s.file_url) {
                              const res = await sertifikatService.download(s.id_sertifikat);
                              if (res.data?.url) {
                                window.open(res.data.url, "_blank", "noreferrer");
                                return;
                              }
                            }
                            unduhSertifikatPdf(s, item.title, item.dosen);
                          } catch {
                            unduhSertifikatPdf(s, item.title, item.dosen);
                          }
                        }}
                        className="mt-4 w-full border-t border-[#F3F4F6] py-3 text-[13px] font-semibold text-[#4B5563]"
                      >
                        Unduh Sertifikat
                      </button>
                    </div>
                  </Panel>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {!loadingProgres && !item && <EmptyPanel title="Tidak ada data progress belajar." />}
    </div>
  );
}
