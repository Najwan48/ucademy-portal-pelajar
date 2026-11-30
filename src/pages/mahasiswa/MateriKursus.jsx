import { Link, useParams } from "react-router-dom";
import { BookOpen, FileText, PlayCircle } from "lucide-react";
import { usePesertaMateri } from "../../hooks/usePesertaMateri";
import { usePesertaKursusDetail } from "../../hooks/usePesertaKursusDetail";

function groupByPertemuan(materi) {
  return materi.reduce((acc, item) => {
    const key = item.pertemuan_ke ?? 0;
    if (!acc[key]) acc[key] = { label: item.pertemuan ?? `Pertemuan ke-${key}`, items: [] };
    acc[key].items.push(item);
    return acc;
  }, {});
}

export default function MateriKursus() {
  const { idJadwal } = useParams();
  const { detail, loading: loadingDetail } = usePesertaKursusDetail(idJadwal);
  const { materi, loading, error } = usePesertaMateri(idJadwal);

  const namaKursus = detail?.mata_kuliah?.nama_mk ?? "Course";
  const grouped = groupByPertemuan(materi);
  const keys = Object.keys(grouped).sort((a, b) => Number(a) - Number(b));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <Link
          to={`/mahasiswa/kursus/${idJadwal}`}
          className="text-[13px] font-bold text-[#167A61] hover:underline"
        >
          Kembali ke Detail Course
        </Link>
        {!loadingDetail && (
          <h1 className="text-2xl font-bold text-[#1E293B]">
            Materi — {namaKursus}
          </h1>
        )}
      </div>

      {loading && (
        <p className="text-sm text-[#64748B]">Memuat materi...</p>
      )}

      {error && (
        <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-[#1E293B]">Gagal memuat materi</p>
          <p className="mt-1 text-[13px] text-[#64748B]">{error}</p>
        </div>
      )}

      {!loading && !error && materi.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
          <BookOpen size={36} className="mx-auto text-[#CBD5E1]" aria-hidden="true" />
          <p className="mt-4 text-sm font-bold text-[#1E293B]">Belum ada materi</p>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Pengajar belum mengunggah materi untuk course ini.
          </p>
        </div>
      )}

      {!loading && !error && keys.length > 0 && (
        <div className="space-y-5">
          {keys.map((key) => {
            const group = grouped[key];
            return (
              <section
                key={key}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="border-b border-gray-100 bg-[#F8FAFC] px-7 py-4">
                  <p className="text-[13px] font-bold uppercase tracking-wide text-[#167A61]">
                    {group.label}
                  </p>
                </div>
                <ul className="divide-y divide-gray-100">
                  {group.items.map((item) => (
                    <li key={item.id} className="flex gap-4 px-7 py-5">
                      <div className="mt-0.5 shrink-0">
                        <FileText size={18} className="text-[#94A3B8]" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#1E293B]">
                          {item.judul_materi}
                        </p>
                        {item.deskripsi && (
                          <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
                            {item.deskripsi}
                          </p>
                        )}
                        {item.link_video_pembelajaran && (
                          <a
                            href={item.link_video_pembelajaran}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#167A61] hover:underline"
                          >
                            <PlayCircle size={14} aria-hidden="true" />
                            Tonton video
                          </a>
                        )}
                        {item.file_materi && item.file_materi.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {item.file_materi.map((path, i) => {
                              const name = path.split("/").pop();
                              return (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-0.5 text-[12px] text-[#64748B]"
                                >
                                  <FileText size={11} aria-hidden="true" />
                                  {name}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
