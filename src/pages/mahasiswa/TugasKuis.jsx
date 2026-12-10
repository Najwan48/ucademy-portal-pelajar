import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Search } from "lucide-react";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import tugasService from "../../services/tugasService";
import { EmptyPanel, Loading, Panel } from "../../components/mahasiswa/MobileUI";

export default function TugasKuis() {
  const { courses } = usePesertaKursus();
  const [selected, setSelected] = useState(null);
  const [tugas, setTugas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    if (!selected) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    tugasService.getByJadwal(selected.id)
      .then((data) => active && setTugas(data))
      .catch(() => active && setTugas([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [selected]);

  const daftar = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const sumber = selected ? tugas.map((t) => ({ ...t, label: t.judul_tugas })) : (courses.diambil || []).map((c) => ({ ...c, label: `${c.title} ${c.dosen || ""}` }));
    if (!q) return sumber;
    return sumber.filter((item) => `${item.label} ${item.deskripsi_tugas || ""}`.toLowerCase().includes(q));
  }, [keyword, courses, selected, tugas]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {selected && (
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Kembali"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#4B5563] shadow-sm"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
        )}
        <h1 className="text-[16px] font-bold text-[#111827]">
          {selected ? "Daftar Tugas" : "Tugas & Kuis kamu"}
        </h1>
      </div>

      <div className="relative">
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder={selected ? "Cari tugas..." : "Cari kursus atau pengajar..."}
          aria-label="Cari"
          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 pr-10 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
        />
        <Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" aria-hidden="true" />
      </div>

      {loading && <Loading label="Memuat data..." />}
      {!loading && daftar.length === 0 && (
        <EmptyPanel title={selected ? "Tidak ada tugas untuk saat ini." : "Kursus tidak ditemukan."} />
      )}

      {!selected && (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {daftar.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="flex w-full items-center gap-4 rounded-xl bg-white p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E0F2F1] text-[16px] font-bold text-[#116E63]">
              {item.title.slice(0, 2).toUpperCase()}
            </span>
            <span>
              <span className="block text-[15px] font-bold text-[#111827]">{item.title}</span>
              <span className="mt-1 block text-[14px] text-[#4B5563]">
                {item.dosen || "Pengajar tidak diketahui"}
              </span>
            </span>
          </button>
        ))}
      </div>
      )}

      {selected && (
      <div className="grid gap-5 lg:grid-cols-2">
      {daftar.map((item) => {
          const nilai = item.nilai;
          const selesai = item.status_pengerjaan === "sudah_dikerjakan";
          return (
            <Panel key={item.id}>
              <p className="text-[12px] font-medium text-[#be3147ff]">
                {`Batas waktu : ${item.batas_waktu ? new Date(item.batas_waktu).toLocaleDateString("id-ID") : "-"}, ${item.batas_waktu ? new Date(item.batas_waktu).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "--:--"}`}
              </p>
              <p className="mt-2 text-[14px] font-bold text-[#111827]">{item.judul_tugas}</p>
              <p className="mt-1 text-[13px] text-[#4B5563]">{item.deskripsi_tugas}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span
                  className={`rounded px-2 py-1 text-[11px] font-semibold ${
                    nilai != null
                      ? "bg-[#E0F2F1] text-[#116E63]"
                      : selesai
                        ? "bg-[#E5E7EB] text-[#4B5563]"
                        : "bg-[#FEE2E2] text-[#DC2626]"
                  }`}
                >
                  {nilai != null
                    ? `Sudah Dinilai - ${nilai}`
                    : selesai
                      ? "Sudah Dikerjakan"
                      : "Belum Dikerjakan"}
                </span>
                <Link
                  to={`/mahasiswa/sesi/${item.id_sesi}`}
                  className="rounded-md bg-[#116E63] px-3 py-2 text-[13px] font-semibold text-white"
                >
                  Lihat tugas
                </Link>
              </div>
            </Panel>
          );
        })}
      </div>
      )}
    </div>
  );
}
