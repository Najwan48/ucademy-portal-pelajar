import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Search } from "lucide-react";
import evaluasiService from "../../services/evaluasiService";
import { pesertaProgresService } from "../../services/pesertaProgresService";
import { EmptyPanel, Loading, Panel, PrimaryButton } from "../../components/mahasiswa/MobileUI";

function DaftarEvaluasi() {
  const [nilai, setNilai] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    let active = true;
    pesertaProgresService.getNilai()
      .then((data) => active && setNilai(data))
      .catch(() => active && setNilai([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const daftar = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return nilai.filter((item) =>
      `${item.course} ${item.lecturer}`.toLowerCase().includes(q),
    );
  }, [nilai, keyword]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari pengajar"
          aria-label="Cari pengajar"
          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 pr-11 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
        />
        <button
          type="button"
          aria-label="Cari"
          className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-md bg-[#116E63] text-white"
        >
          <Search size={16} aria-hidden="true" />
        </button>
      </div>

      {loading && <Loading label="Memuat data..." />}
      {!loading && daftar.length === 0 && (
        <EmptyPanel title="Tidak ada data evaluasi." />
      )}

      {!loading &&
        daftar.map((item) => (
          <Link
            key={item.id}
            to={`/mahasiswa/evaluasi/${item.id}`}
            className={`block rounded-xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.05)] ${
              !item.needsEval ? "pointer-events-none opacity-70" : ""
            }`}
          >
            <p className="text-[14px] font-semibold text-[#111827]">{item.lecturer}</p>
            <p className="mt-1 text-[13px] text-[#6B7280]">{item.course}</p>
            {item.needsEval ? (
              <p className="mt-2 text-[13px] font-semibold text-[#EF4444]">
                *Belum mengisi
              </p>
            ) : (
              <p className="mt-2 text-[13px] font-bold text-[#116E63]">
                Nilai: {item.rataRata}
              </p>
            )}
          </Link>
        ))}
    </div>
  );
}

function FormEvaluasi({ idJadwal }) {
  const navigate = useNavigate();
  const [pertanyaan, setPertanyaan] = useState([]);
  const [jawaban, setJawaban] = useState({});
  const [halaman, setHalaman] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pesan, setPesan] = useState(null);

  useEffect(() => {
    let active = true;
    evaluasiService.getPertanyaansAktif()
      .then((data) => active && setPertanyaan(data))
      .catch(() => active && setPesan("Terjadi kesalahan jaringan."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const grup = useMemo(() => {
    const map = new Map();
    pertanyaan.forEach((item) => {
      const key = (item.kategori || "umum").replaceAll("_", " ");
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    const hasil = [];
    map.forEach((items, kategori) => {
      for (let i = 0; i < items.length; i += 5) {
        hasil.push({ kategori, items: items.slice(i, i + 5) });
      }
    });
    return hasil;
  }, [pertanyaan]);

  const current = grup[halaman];

  const lanjut = async () => {
    if (current.items.some((item) => jawaban[item.id_pertanyaan] == null)) {
      setPesan("Harap isi semua pilihan pada pertanyaan sebelum melanjutkan.");
      return;
    }
    setPesan(null);
    if (halaman < grup.length - 1) {
      setHalaman(halaman + 1);
      return;
    }
    try {
      const jawabanArray = pertanyaan
        .filter((item) => jawaban[item.id_pertanyaan] != null)
        .map((item) => {
          const value = jawaban[item.id_pertanyaan];
          return item.tipe_pertanyaan === "teks"
            ? { id_pertanyaan: item.id_pertanyaan, jawaban_teks: String(value) }
            : { id_pertanyaan: item.id_pertanyaan, skor: Number(value) };
        });
      await evaluasiService.submitJawaban(idJadwal, jawabanArray);
      navigate("/mahasiswa/nilai");
    } catch {
      setPesan("Terjadi kesalahan saat menyimpan evaluasi.");
    }
  };

  if (loading) return <Loading label="Memuat data..." />;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigate("/mahasiswa/evaluasi")} aria-label="Kembali">
          <ChevronLeft size={20} className="text-[#111827]" />
        </button>
        <h1 className="text-[16px] font-bold text-[#111827]">Evaluasi</h1>
      </div>

      {grup.length === 0 && <EmptyPanel title="Tidak ada pertanyaan evaluasi." />}

      {current && (
        <Panel>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-bold uppercase text-[#111827]">
                {current.kategori}
              </h2>
              <p className="mt-1 text-[13px] text-[#6B7280]">
                Isi form di bawah untuk dapat melihat nilai
              </p>
            </div>
            <span className="text-[13px] text-[#9CA3AF]">
              {halaman + 1} dari {grup.length}
            </span>
          </div>

          <div className="mt-5 space-y-6">
            {current.items.map((item, index) => (
              <div key={item.id_pertanyaan}>
                <p className="text-[13px] font-semibold text-[#111827]">
                  {index + 1}. {item.teks_pertanyaan}
                </p>
                {item.tipe_pertanyaan === "teks" ? (
                  <textarea
                    rows={4}
                    value={jawaban[item.id_pertanyaan] ?? ""}
                    onChange={(event) =>
                      setJawaban({ ...jawaban, [item.id_pertanyaan]: event.target.value })
                    }
                    placeholder="Tuliskan jawaban Anda di sini..."
                    className="mt-2 h-[100px] w-full rounded-lg border border-[#E5E7EB] p-3 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
                  />
                ) : (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="whitespace-pre-line text-[12px] font-semibold text-[#116E63]">
                      {"Tidak\npuas"}
                    </span>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          setJawaban({ ...jawaban, [item.id_pertanyaan]: value })
                        }
                        className={`h-9 w-9 rounded-full border-2 text-[12px] font-bold ${
                          jawaban[item.id_pertanyaan] === value
                            ? "border-[#116E63] bg-[#116E63] text-white"
                            : "border-[#E5E7EB] text-[#6B7280]"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                    <span className="whitespace-pre-line text-[12px] font-semibold text-[#116E63]">
                      {"Sangat\nPuas"}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {pesan && <p className="mt-4 text-[12px] font-bold text-red-500">{pesan}</p>}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() =>
                halaman === 0 ? navigate("/mahasiswa/evaluasi") : setHalaman(halaman - 1)
              }
              className="flex-1 rounded-lg border border-[#E5E7EB] py-3 text-[14px] font-semibold text-[#4B5563]"
            >
              {halaman === 0 ? "Keluar" : "Kembali"}
            </button>
            <PrimaryButton className="flex-1" onClick={lanjut}>
              {halaman < grup.length - 1 ? "Lanjutkan" : "Selesai"}
            </PrimaryButton>
          </div>
        </Panel>
      )}
    </div>
  );
}

export default function Evaluasi() {
  const { idJadwal } = useParams();
  return idJadwal ? <FormEvaluasi idJadwal={idJadwal} /> : <DaftarEvaluasi />;
}
