import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { usePesertaProgres } from "../../hooks/usePesertaProgres";
import { EmptyPanel, Loading, Panel } from "../../components/mahasiswa/MobileUI";

function Bar({ label, current, total }) {
  const persen = total ? Math.round((current / total) * 100) : 0;
  return (
    <div className="mt-3">
      <div className="flex justify-between text-[13px] font-semibold text-[#374151]">
        <span>{label}</span>
        <span>{total > 0 ? `${current} / ${total}` : `${persen}%`}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E5E7EB]">
        <div
          className="h-full rounded-full bg-[#1D4ED8]"
          style={{ width: `${persen}%` }}
        />
      </div>
    </div>
  );
}

export default function ProgresBelajar() {
  const { progres, loading } = usePesertaProgres();
  const [keyword, setKeyword] = useState("");

  const daftar = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return progres;
    return progres.filter((item) =>
      `${item.title} ${item.dosen || ""}`.toLowerCase().includes(q),
    );
  }, [progres, keyword]);

  return (
    <div className="space-y-5">
      <div className="relative max-w-xl">
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari kursus atau pengajar..."
          aria-label="Cari kursus atau pengajar"
          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 pr-11 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
        />
        <Search
          size={17}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
          aria-hidden="true"
        />
      </div>

      {loading && <Loading label="Memuat data..." />}
      {!loading && daftar.length === 0 && (
        <EmptyPanel title="Tidak ada data progress belajar." />
      )}

      {!loading && daftar.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {daftar.map((item) => (
            <Link key={item.id} to={`/mahasiswa/progres/${item.id}`} className="block">
              <Panel className="flex h-full gap-4">
                <img
                  src={item.image || "/mobile-assets/Bookshelf.png"}
                  alt=""
                  className="h-[100px] w-[100px] shrink-0 rounded-xl object-cover"
                  onError={(event) => {
                    event.currentTarget.src = "/mobile-assets/Bookshelf.png";
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold text-[#111827]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[12px] text-[#6B7280]">{item.dosen}</p>
                  <Bar label="Absensi" current={item.absensi_current} total={item.absensi_total} />
                  <Bar label="Tugas" current={item.tugas_current} total={item.tugas_total} />
                </div>
              </Panel>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
