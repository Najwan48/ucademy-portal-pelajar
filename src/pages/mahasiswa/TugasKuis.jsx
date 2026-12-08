import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, ExternalLink } from "lucide-react";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import tugasService from "../../services/tugasService";
import {
  Card,
  EmptyState,
  LoadingState,
  PageIntro,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

function statusTugas(tugas) {
  if (tugas.status_pengerjaan === "sudah_dinilai" || tugas.nilai != null) {
    return { label: "Sudah dinilai", className: "bg-[#D1FAE5] text-[#065F46]" };
  }
  if (tugas.status_pengerjaan === "sudah_dikerjakan") {
    return { label: "Sudah dikerjakan", className: "bg-[#DBEAFE] text-[#1E40AF]" };
  }
  return { label: "Belum dikerjakan", className: "bg-[#FEF3C7] text-[#854D0E]" };
}

export default function TugasKuis() {
  const { courses, loading: loadingKursus } = usePesertaKursus();
  const [selected, setSelected] = useState(null);
  const [tugas, setTugas] = useState([]);
  const [loading, setLoading] = useState(false);

  const diambil = courses.diambil || [];

  useEffect(() => {
    if (!selected) {
      setTugas([]);
      return;
    }
    let active = true;
    setLoading(true);
    tugasService
      .getByJadwal(selected.id)
      .then((data) => {
        if (active) setTugas(data);
      })
      .catch(() => {
        if (active) setTugas([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selected]);

  return (
    <div className="space-y-6">
      <PageIntro
        title="Tugas & Kuis"
        description="Pilih course untuk melihat tugas, batas waktu, dan status pengerjaannya."
      />

      {loadingKursus && <LoadingState label="Memuat daftar course..." />}

      {!loadingKursus && diambil.length === 0 && (
        <Card>
          <EmptyState
            icon={ClipboardList}
            title="Belum ada course yang diikuti"
            description="Daftar ke course terlebih dahulu untuk melihat tugas dan kuis."
            action={
              <Link
                to="/mahasiswa/kursus"
                className="mt-5 inline-block rounded-lg bg-[#0E5C46] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-[#0A4736]"
              >
                Lihat Short Course
              </Link>
            }
          />
        </Card>
      )}

      {!loadingKursus && diambil.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <Card className="h-fit py-2">
            <p className="px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-[#94A3B8]">
              Course saya
            </p>
            {diambil.map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelected(course)}
                className={`w-full px-5 py-3 text-left text-[13px] transition ${
                  selected?.id === course.id
                    ? "border-l-[3px] border-[#0E5C46] bg-[#EAF2EE] font-bold text-[#0E5C46]"
                    : "border-l-[3px] border-transparent text-[#475569] hover:bg-[#F7FAF9]"
                }`}
              >
                {course.title}
              </button>
            ))}
          </Card>

          <div className="space-y-4">
            {!selected && (
              <Card>
                <EmptyState
                  icon={ClipboardList}
                  title="Pilih sebuah course"
                  description="Tugas dan kuis dari course tersebut akan tampil di sini."
                />
              </Card>
            )}

            {selected && loading && <LoadingState label="Memuat tugas..." />}

            {selected && !loading && tugas.length === 0 && (
              <Card>
                <EmptyState
                  icon={ClipboardList}
                  title="Belum ada tugas"
                  description="Pengajar belum membagikan tugas atau kuis di course ini."
                />
              </Card>
            )}

            {selected &&
              !loading &&
              tugas.map((item) => {
                const status = statusTugas(item);
                return (
                  <Card key={item.id} className="p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[15px] font-bold text-[#1E293B]">
                          {item.judul_tugas}
                        </h2>
                        <p className="mt-1 text-[12px] text-[#64748B]">
                          {formatTanggal(item.batas_waktu, true)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-3 text-[13px] leading-relaxed text-[#475569]">
                      {item.deskripsi_tugas || "Tidak ada deskripsi."}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-5">
                      {item.link_cbt && (
                        <a
                          href={item.link_cbt}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#167A61] hover:underline"
                        >
                          Kerjakan di CBT
                          <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      )}
                      {item.id_sesi && (
                        <Link
                          to={`/mahasiswa/sesi/${item.id_sesi}`}
                          className="text-[12px] font-bold text-[#167A61] hover:underline"
                        >
                          Lihat detail
                        </Link>
                      )}
                    </div>
                  </Card>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
