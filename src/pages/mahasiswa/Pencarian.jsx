import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, FileText, Search } from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import {
  Card,
  EmptyState,
  LoadingState,
  PageIntro,
} from "../../components/mahasiswa/PageUI";

export default function Pencarian() {
  const [keyword, setKeyword] = useState("");
  const [hasil, setHasil] = useState({ kursus: [], materi: [] });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("kursus");
  const { courses } = usePesertaKursus();

  // Pencarian lokal dipakai bila endpoint backend tidak tersedia.
  const lokal = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return { kursus: [], materi: [] };
    const semua = [...(courses.tersedia || []), ...(courses.diambil || [])];
    return {
      kursus: semua
        .filter((item) =>
          `${item.title} ${item.deskripsi || ""} ${item.dosen || ""}`
            .toLowerCase()
            .includes(q),
        )
        .map((item) => ({
          id: item.id,
          id_jadwal: item.id,
          title: item.title,
          lecturer: item.dosen,
          kelas: item.type,
          type: "Kursus",
          isDiambil: (courses.diambil || []).some((c) => c.id === item.id),
        })),
      materi: [],
    };
  }, [keyword, courses]);

  useEffect(() => {
    const q = keyword.trim();
    if (!q) {
      setHasil({ kursus: [], materi: [] });
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await pesertaEkstraService.search(q);
        if (active) setHasil(data);
      } catch {
        // Backend belum mendukung pencarian di semua driver database.
        if (active) setHasil(lokal);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [keyword, lokal]);

  const aktif = tab === "kursus" ? hasil.kursus : hasil.materi;
  const punyaKeyword = keyword.trim().length > 0;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Pencarian"
        description="Cari course atau materi pembelajaran yang tersedia di portal."
      />

      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari nama course atau materi..."
          aria-label="Cari course atau materi"
          className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm text-[#1E293B] shadow-sm outline-none transition placeholder:text-[#94A3B8] focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
        />
      </div>

      {punyaKeyword && (
        <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1">
          {[
            { key: "kursus", label: "Kursus", count: hasil.kursus.length },
            { key: "materi", label: "Materi", count: hasil.materi.length },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              aria-pressed={tab === item.key}
              className={`rounded-lg px-4 py-2 text-[13px] font-bold transition ${
                tab === item.key
                  ? "bg-[#0E5C46] text-white"
                  : "text-[#64748B] hover:text-[#1E293B]"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
      )}

      {loading && <LoadingState label="Mencari..." />}

      {!loading && punyaKeyword && aktif.length === 0 && (
        <Card>
          <EmptyState
            icon={tab === "kursus" ? BookOpen : FileText}
            title={`Tidak ada ${tab} yang cocok`}
            description="Coba kata kunci lain, misalnya nama course atau judul materi."
          />
        </Card>
      )}

      {!loading && aktif.length > 0 && (
        <Card>
          <ul>
            {aktif.map((item, index) => (
              <li
                key={item.id || index}
                className="flex items-center gap-4 border-b border-gray-100 px-6 py-4 last:border-b-0"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EE] text-[#0E5C46]">
                  {tab === "kursus" ? (
                    <BookOpen size={17} aria-hidden="true" />
                  ) : (
                    <FileText size={17} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold text-[#1E293B]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#64748B]">
                    {item.lecturer || "-"}
                    {item.course ? ` · ${item.course}` : ""}
                    {item.kelas ? ` · ${item.kelas}` : ""}
                  </p>
                </div>
                {tab === "kursus" && item.id_jadwal && (
                  <Link
                    to={`/mahasiswa/kursus/${item.id_jadwal}`}
                    className="shrink-0 text-[12px] font-bold text-[#167A61] hover:underline"
                  >
                    Detail
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
