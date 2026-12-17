import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import materiService from "../../services/materiService";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import { Loading } from "../../components/mahasiswa/MobileUI";

export default function Pencarian() {
  const [params, setParams] = useSearchParams();
  const [keyword, setKeyword] = useState(params.get("q") || "");
  const [hasil, setHasil] = useState({ kursus: [], materi: [] });
  const [loading, setLoading] = useState(false);
  const { courses } = usePesertaKursus();

  useEffect(() => {
    const q = keyword.trim();
    if (!q) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasil({ kursus: [], materi: [] });
      return;
    }
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      const cariLokal = async () => {
        // Fallback lokal: kursus dari daftar, materi dari semua kursus yang diikuti.
        const qLower = q.toLowerCase();
        const semua = [...(courses.diambil || []), ...(courses.tersedia || [])];
        const kursusHasil = semua
          .filter((item) => `${item.title} ${item.dosen || ""}`.toLowerCase().includes(qLower))
          .map((item) => ({
            id: item.id,
            id_jadwal: item.id,
            title: item.title,
            lecturer: item.dosen,
            kelas: item.type,
            type: "Kursus",
          }));

        let materiHasil;
        try {
          const perKursus = await Promise.all(
            (courses.diambil || []).map(async (course) => {
              try {
                const daftar = await materiService.getByJadwal(course.id);
                return daftar.map((m) => ({
                  ...m,
                  courseTitle: course.title,
                  dosen: course.dosen,
                }));
              } catch {
                return [];
              }
            }),
          );
          materiHasil = perKursus
            .flat()
            .filter((m) =>
              `${m.judul_materi || m.judul || m.title || ""} ${m.deskripsi || ""}`.toLowerCase().includes(qLower),
            )
            .map((m) => ({
              id: m.id_materi || m.id,
              id_sesi: m.id_sesi,
              title: m.judul_materi || m.judul || m.title,
              course: m.courseTitle,
              lecturer: m.dosen,
              type: "Materi",
            }));
        } catch {
          materiHasil = [];
        }

        if (active) setHasil({ kursus: kursusHasil, materi: materiHasil });
      };

      try {
        // Backend search boleh dicoba, tapi jangan ditunggu lama kalau lagi error.
        const timeout = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("timeout")), 4000),
        );
        setHasil(await Promise.race([pesertaEkstraService.search(q), timeout]));
      } catch {
        await cariLokal();
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [keyword, courses]);

  const cari = (event) => {
    event.preventDefault();
    setParams({ q: keyword });
  };

  const daftar = [...hasil.kursus, ...hasil.materi];

  return (
    <div className="space-y-4">
      <form onSubmit={cari} className="flex items-center gap-2">
        <input
          autoFocus
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari materi atau kursus..."
          aria-label="Cari materi atau kursus"
          className="h-11 flex-1 rounded-xl bg-[#F3F4F6] px-4 text-[13px] outline-none placeholder:text-[#9CA3AF]"
        />
        <button
          type="submit"
          aria-label="Cari"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#167A61] text-white"
        >
          <Search size={18} aria-hidden="true" />
        </button>
      </form>

      {loading && <Loading label="Mencari..." />}

      {!loading && keyword.trim() && daftar.length === 0 && (
        <p className="py-10 text-center text-[14px] text-[#6B7280]">
          {`Tidak ada hasil yang ditemukan untuk "${keyword}"`}
        </p>
      )}

      <div className="space-y-3">
        {daftar.map((item, index) => (
          <Link
            key={item.id || index}
            to={
              item.type === "Materi"
                ? item.id_sesi
                  ? `/mahasiswa/sesi/${item.id_sesi}`
                  : "/mahasiswa/materi"
                : item.id_jadwal
                  ? `/mahasiswa/kursus/${item.id_jadwal}`
                  : "/mahasiswa/kursus"
            }
            className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
          >
            <img
              src={item.image || "/mobile-assets/Bookshelf.png"}
              alt=""
              className="h-20 w-20 rounded-lg object-cover"
              onError={(event) => {
                event.currentTarget.src = "/mobile-assets/Bookshelf.png";
              }}
            />
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase text-[#167A61]">
                {item.type === "Materi" ? "Materi" : "Kursus"}
              </span>
              <span className="mt-0.5 block truncate text-[14px] font-bold text-[#111827]">
                {item.title}
              </span>
              <span className="mt-1 block text-[12px] text-[#6B7280]">
                {item.lecturer || item.course || "-"}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
