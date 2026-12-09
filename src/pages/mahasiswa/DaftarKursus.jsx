import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import { Loading } from "../../components/mahasiswa/MobileUI";

const fallbackGambar =
  "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&q=80";

function FilterSheet({ options, selected, setSelected, onClose, jumlah }) {
  const toggle = (key, value) => {
    const list = selected[key];
    setSelected({
      ...selected,
      [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={onClose}>
      <div
        className="max-h-[75vh] w-full overflow-y-auto rounded-t-[20px] bg-white p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-[#111827]">Urutkan dan Filter</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="text-[20px] text-[#6B7280]">
            ×
          </button>
        </div>
        {[
          ["Hari", "hari"],
          ["Pengajar", "dosen"],
          ["Kelas", "type"],
        ].map(([label, key]) => (
          <div key={key} className="border-b border-[#F3F4F6] py-4">
            <p className="text-[14px] font-semibold text-[#111827]">{label}</p>
            {options[key].length === 0 ? (
              <p className="mt-2 text-[13px] text-[#9CA3AF]">
                {`Tidak ada opsi ${key}`}
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {options[key].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggle(key, value)}
                    className={`rounded-lg px-3 py-2 text-[12px] font-semibold ${
                      selected[key].includes(value)
                        ? "bg-[#116E63] text-white"
                        : "bg-[#F8FAFC] text-[#4B5563]"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-[30px] bg-[#116E63] py-3 text-[14px] font-bold text-white"
          >
            Tampilkan {jumlah} Hasil
          </button>
          <button
            type="button"
            onClick={() => setSelected({ hari: [], dosen: [], type: [] })}
            className="flex-1 rounded-[30px] border border-[#E5E7EB] py-3 text-[14px] font-semibold text-[#6B7280]"
          >
            Hapus Filter
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DaftarKursus() {
  const { courses, loading } = usePesertaKursus();
  const [tab, setTab] = useState("diambil");
  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState(false);
  const [selected, setSelected] = useState({ hari: [], dosen: [], type: [] });

  const opsi = useMemo(() => {
    const semua = [...(courses.diambil || []), ...(courses.tersedia || [])];
    const unik = (key) => [...new Set(semua.map((item) => item[key]).filter(Boolean))];
    return { hari: unik("hari"), dosen: unik("dosen"), type: unik("type") };
  }, [courses]);

  const daftar = useMemo(() => {
    const sumber = tab === "diambil" ? courses.diambil || [] : courses.tersedia || [];
    const q = keyword.trim().toLowerCase();
    return sumber.filter((item) => {
      const cocok = `${item.title} ${item.dosen || ""}`.toLowerCase().includes(q);
      const hariOk = !selected.hari.length || selected.hari.includes(item.hari);
      const dosenOk = !selected.dosen.length || selected.dosen.includes(item.dosen);
      const typeOk = !selected.type.length || selected.type.includes(item.type);
      return cocok && hariOk && dosenOk && typeOk;
    });
  }, [courses, tab, keyword, selected]);

  const jumlahFilter = Object.values(selected).reduce((sum, list) => sum + list.length, 0);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Cari kursus atau pengajar..."
            aria-label="Cari kursus atau pengajar"
            className="h-12 w-full rounded-xl border border-[#E5E7EB] bg-white px-4 pr-10 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
          />
          <Search
            size={17}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
            aria-hidden="true"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilter(true)}
          aria-label="Urutkan dan Filter"
          className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#111827]"
        >
          <SlidersHorizontal size={19} aria-hidden="true" />
          {jumlahFilter > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#EF4444] text-[10px] font-bold text-white">
              {jumlahFilter}
            </span>
          )}
        </button>
      </div>

      <div className="flex rounded-[10px] bg-[#E5E7EB] p-1">
        {[
          ["diambil", "Diambil"],
          ["tersedia", "Tersedia"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex-1 rounded-lg py-2.5 text-[14px] font-semibold ${
              tab === key ? "bg-white text-[#116E63] shadow-sm" : "text-[#6B7280]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <Loading label="Memuat data..." />}
      {!loading && daftar.length === 0 && (
        <div className="flex flex-col items-center">
          <img
            src="/mobile-assets/kosong.png"
            alt=""
            className="h-[200px] w-[250px] object-contain"
          />
          <p className="text-center text-[14px] leading-5 text-[#6B7280]">
            {tab === "diambil"
              ? "Tidak ada kelas yang diambil."
              : "Tidak ada kelas yang tersedia."}
          </p>
        </div>
      )}

      {!loading && (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {daftar.map((item) => (
          <Link
            key={item.id}
            to={`/mahasiswa/kursus/${item.id}`}
            className="flex gap-4 rounded-2xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
          >
            <img
              src={item.image || fallbackGambar}
              alt=""
              className="h-28 w-[120px] shrink-0 rounded-xl object-cover"
              onError={(event) => {
                event.currentTarget.src = fallbackGambar;
              }}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-bold text-[#111827]">
                {item.title || "Judul Tidak Tersedia"}
              </p>
              <p className="mt-1 text-[12px] text-[#9CA3AF]">
                {item.type || "Tipe Tidak Tersedia"}
              </p>
              <p className="mt-1 text-[12px] text-[#9CA3AF]">
                {item.time || "Waktu Tidak Tersedia"}
              </p>
              <p className="mt-2 text-[11px] font-semibold text-[#111827]">
                {item.dosen || "Pengajar Tidak Tersedia"}
              </p>
              <p className="mt-0.5 text-[9px] text-[#9CA3AF]">Pengajar</p>
            </div>
          </Link>
        ))}
      </div>
      )}

      {filter && (
        <FilterSheet
          options={opsi}
          selected={selected}
          setSelected={setSelected}
          onClose={() => setFilter(false)}
          jumlah={daftar.length}
        />
      )}
    </div>
  );
}
