import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Award, ClipboardList, TrendingUp } from "lucide-react";
import { usePesertaProgres } from "../../hooks/usePesertaProgres";
import tugasService from "../../services/tugasService";
import sertifikatService from "../../services/sertifikatService";
import {
  Card,
  EmptyState,
  LoadingState,
  PageIntro,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

export default function DetailProgres() {
  const { idJadwal } = useParams();
  const { progres, loading: loadingProgres } = usePesertaProgres();
  const [tugas, setTugas] = useState([]);
  const [sertifikat, setSertifikat] = useState([]);
  const [loading, setLoading] = useState(true);

  const item = progres.find((p) => p.id === idJadwal);

  useEffect(() => {
    if (loadingProgres || !item) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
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

  const persenAbsen = item?.absensi_total
    ? Math.round((item.absensi_current / item.absensi_total) * 100)
    : 0;
  const persenTugas = item?.tugas_total
    ? Math.round((item.tugas_current / item.tugas_total) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Detail Progres"
        description={
          item
            ? `Ringkasan kehadiran, tugas, dan sertifikat ${item.title}.`
            : "Ringkasan belajar kamu pada sebuah course."
        }
        action={
          <Link
            to="/mahasiswa/progres"
            className="text-[12px] font-bold text-[#167A61] hover:underline"
          >
            Kembali
          </Link>
        }
      />

      {(loadingProgres || loading) && <LoadingState label="Memuat detail progres..." />}

      {!loadingProgres && !loading && !item && (
        <Card>
          <EmptyState
            icon={TrendingUp}
            title="Progres tidak ditemukan"
            description="Course ini belum termasuk dalam progres belajar kamu."
          />
        </Card>
      )}

      {!loadingProgres && item && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Kehadiran", `${item.absensi_current}/${item.absensi_total} sesi`, persenAbsen],
              ["Tugas selesai", `${item.tugas_current}/${item.tugas_total} tugas`, persenTugas],
            ].map(([label, value, persen]) => (
              <Card key={label} className="p-6">
                <p className="text-[12px] text-[#64748B]">{label}</p>
                <p className="mt-1 text-xl font-bold text-[#1E293B]">{value}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full rounded-full bg-[#167A61]"
                    style={{ width: `${persen}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[#94A3B8]">{persen}% selesai</p>
              </Card>
            ))}
          </div>

          <Card>
            <div className="flex items-center gap-2 border-b border-gray-100 px-6 py-4">
              <ClipboardList size={16} className="text-[#167A61]" aria-hidden="true" />
              <h2 className="text-[14px] font-bold text-[#1E293B]">Nilai tugas kamu</h2>
            </div>
            {tugas.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="Belum ada nilai tugas"
                description="Nilai akan muncul setelah pengajar menilai hasil pengerjaan kamu."
              />
            ) : (
              <ul className="divide-y divide-gray-100">
                {tugas.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-[#1E293B]">
                        {t.judul_tugas}
                      </p>
                      <p className="mt-1 text-[11px] text-[#94A3B8]">
                        {formatTanggal(t.batas_waktu, true)}
                      </p>
                    </div>
                    <span className="text-[15px] font-bold text-[#0E5C46]">
                      {t.nilai != null ? Math.ceil(Number(t.nilai)) : "-"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 border-b border-gray-100 px-6 py-4">
              <Award size={16} className="text-[#167A61]" aria-hidden="true" />
              <h2 className="text-[14px] font-bold text-[#1E293B]">Sertifikat kamu</h2>
            </div>
            {sertifikat.length === 0 ? (
              <EmptyState
                icon={Award}
                title="Belum ada sertifikat"
                description="Sertifikat diterbitkan setelah course selesai dan dinyatakan lulus."
              />
            ) : (
              <ul className="divide-y divide-gray-100">
                {sertifikat.map((s) => (
                  <li
                    key={s.id_sertifikat}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-[#1E293B]">
                        {s.nomor_sertifikat}
                      </p>
                      <p className="mt-1 text-[11px] text-[#94A3B8]">
                        {formatTanggal(s.tanggal_terbit)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await sertifikatService.download(s.id_sertifikat);
                          if (res.data?.url)
                            window.open(res.data.url, "_blank", "noreferrer");
                        } catch {
                          /* biarkan pesan kosong: file belum tersedia */
                        }
                      }}
                      className="text-[12px] font-bold text-[#167A61] hover:underline"
                    >
                      Unduh sertifikat
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
