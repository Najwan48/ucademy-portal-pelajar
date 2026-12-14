import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Download, Search } from "lucide-react";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import materiService from "../../services/materiService";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import { EmptyPanel, Loading, Panel, SectionTitle } from "../../components/mahasiswa/MobileUI";

function iconFile(nama) {
  const ext = (nama || "").split(".").pop()?.toLowerCase();
  if (["pdf"].includes(ext)) return "/mobile-assets/pdf.png";
  if (["doc", "docx"].includes(ext)) return "/mobile-assets/doc.png";
  if (["xls", "xlsx"].includes(ext)) return "/mobile-assets/xls.png";
  if (["ppt", "pptx"].includes(ext)) return "/mobile-assets/ppt.png";
  if (["png", "jpg", "jpeg"].includes(ext)) return "/mobile-assets/img.png";
  return "/mobile-assets/other.png";
}

export default function Materi() {
  const { courses } = usePesertaKursus();
  const [selected, setSelected] = useState(null);
  const [materi, setMateri] = useState([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [pesan, setPesan] = useState(null);

  useEffect(() => {
    if (!selected) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    materiService
      .getByJadwal(selected.id)
      .then((data) => active && setMateri(data))
      .catch(() => active && setMateri([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [selected]);

  const daftar = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const semua = courses.diambil || [];
    if (!q) return semua;
    return semua.filter((item) =>
      `${item.title} ${item.dosen || ""}`.toLowerCase().includes(q),
    );
  }, [courses, keyword]);

  const unduh = (item) => {
    const files = Array.isArray(item.file_materi)
      ? item.file_materi
      : item.file_materi
        ? [item.file_materi]
        : [];
    if (!files.length) {
      setPesan("Materi tidak ditemukan.");
      return;
    }
    pesertaEkstraService.downloadFiles(files);
  };

  return (
    <div className="space-y-5">
      {pesan && (
        <p className="rounded-lg bg-[#E0F2F1] px-4 py-3 text-[12px] font-bold text-[#116E63]">
          {pesan}
        </p>
      )}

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
        <div className="relative flex-1">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder={selected ? "Cari materi..." : "Cari kursus atau pengajar..."}
            aria-label="Cari"
            className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 pr-11 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
          />
          <Search
            size={17}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
            aria-hidden="true"
          />
        </div>
      </div>

      {!selected && (
        <>
          {daftar.length === 0 ? (
            <EmptyPanel title="Kursus tidak ditemukan." />
          ) : (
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
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-bold text-[#111827]">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-[14px] text-[#4B5563]">
                      {item.dosen || "-"}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {selected && (
        <>
          <SectionTitle>{selected.title}</SectionTitle>
          {loading && <Loading label="Memuat data..." />}
          {!loading && materi.length === 0 && (
            <EmptyPanel title="Materi tidak ditemukan." />
          )}
          {!loading && materi.length > 0 && (
            <Panel className="divide-y divide-[#F3F4F6] p-0">
              {materi.map((item, index) => {
                const files = Array.isArray(item.file_materi)
                  ? item.file_materi
                  : item.file_materi
                    ? [item.file_materi]
                    : [];
                return (
                  <div key={item.id_materi || item.id || index} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[#111827]">
                          {files[0]?.split("/").pop()?.replace(/^[a-f0-9-]+_/, "") || "-"}
                        </p>
                        <p className="mt-1 text-[13px] text-[#4B5563]">
                          {item.judul_materi}
                        </p>
                        <p className="mt-1 text-[13px] text-[#909090]">
                          Pertemuan {item.sesiPertemuan?.pertemuan_ke ?? item.pertemuan_ke ?? "-"}
                        </p>
                      </div>
                      {files.length > 0 && (
                        <button
                          type="button"
                          onClick={() => unduh(item)}
                          aria-label="Unduh materi"
                          className="text-[#6B7280]"
                        >
                          <Download size={20} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {files.length > 0 && (
                      <div className="mt-2 flex gap-2">
                        {files.map((file, i) => (
                          <img
                            key={i}
                            src={iconFile(file)}
                            alt=""
                            aria-hidden="true"
                            className="h-6 w-6"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
