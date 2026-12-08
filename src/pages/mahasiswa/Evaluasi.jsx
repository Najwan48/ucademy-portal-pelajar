import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ClipboardCheck, Search } from "lucide-react";
import evaluasiService from "../../services/evaluasiService";
import { pesertaProgresService } from "../../services/pesertaProgresService";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageIntro,
  PrimaryButton,
} from "../../components/mahasiswa/PageUI";

/** Daftar course yang menunggu evaluasi. */
function DaftarEvaluasi() {
  const [nilai, setNilai] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    let active = true;
    pesertaProgresService
      .getNilai()
      .then((data) => active && setNilai(data))
      .catch(() => active && setError("Daftar evaluasi belum dapat dimuat."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const items = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return nilai.filter(
      (item) =>
        item.needsEval &&
        `${item.course} ${item.lecturer}`.toLowerCase().includes(q),
    );
  }, [nilai, keyword]);

  return (
    <div className="space-y-6">
      <PageIntro
        title="Evaluasi Pengajar"
        description="Isi evaluasi untuk course yang masih menunggu umpan balik kamu."
      />

      <div className="relative">
        <Search
          size={17}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari pengajar atau course..."
          aria-label="Cari pengajar atau course"
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
        />
      </div>

      {loading && <LoadingState label="Memuat daftar evaluasi..." />}
      {!loading && error && <ErrorState message={error} />}

      {!loading && !error && items.length === 0 && (
        <Card>
          <EmptyState
            icon={ClipboardCheck}
            title="Tidak ada evaluasi tertunda"
            description="Semua evaluasi yang perlu kamu isi sudah selesai."
          />
        </Card>
      )}

      {!loading && !error && items.length > 0 && (
        <Card>
          <ul>
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-6 py-5 last:border-b-0"
              >
                <div>
                  <p className="text-[14px] font-bold text-[#1E293B]">{item.course}</p>
                  <p className="mt-1 text-[12px] text-[#64748B]">{item.lecturer}</p>
                  <p className="mt-1 text-[12px] font-bold text-amber-600">
                    Belum mengisi evaluasi
                  </p>
                </div>
                <Link
                  to={`/mahasiswa/evaluasi/${item.id}`}
                  className="rounded-lg bg-[#0E5C46] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#0A4736]"
                >
                  Isi evaluasi
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/** Form evaluasi per course, dibagi per kategori (maks. 5 pertanyaan per halaman). */
function FormEvaluasi({ idJadwal }) {
  const navigate = useNavigate();
  const [pertanyaan, setPertanyaan] = useState([]);
  const [jawaban, setJawaban] = useState({});
  const [halaman, setHalaman] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    evaluasiService
      .getPertanyaansAktif()
      .then((data) => active && setPertanyaan(data))
      .catch(() => active && setError("Pertanyaan evaluasi belum dapat dimuat."))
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

  const setJawabanFor = (id, value) =>
    setJawaban((prev) => ({ ...prev, [id]: value }));

  const lanjut = async () => {
    const belumLengkap = current.items.some(
      (item) => jawaban[item.id_pertanyaan] == null,
    );
    if (belumLengkap) {
      setError("Lengkapi semua pertanyaan di halaman ini terlebih dahulu.");
      return;
    }
    setError(null);
    if (halaman < grup.length - 1) {
      setHalaman(halaman + 1);
      return;
    }

    setBusy(true);
    try {
      const payload = pertanyaan
        .filter((item) => jawaban[item.id_pertanyaan] != null)
        .map((item) => {
          const value = jawaban[item.id_pertanyaan];
          return item.tipe_pertanyaan === "teks"
            ? { id_pertanyaan: item.id_pertanyaan, jawaban_teks: String(value) }
            : { id_pertanyaan: item.id_pertanyaan, skor: Number(value) };
        });
      await evaluasiService.submitJawaban(idJadwal, payload);
      navigate("/mahasiswa/nilai");
    } catch (err) {
      setError(err.response?.data?.message || "Evaluasi gagal disimpan.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageIntro
        title="Isi Evaluasi"
        description="Berikan penilaian agar pengajar dapat terus meningkatkan kualitas course."
        action={
          <Link
            to="/mahasiswa/evaluasi"
            className="text-[12px] font-bold text-[#167A61] hover:underline"
          >
            Kembali
          </Link>
        }
      />

      {loading && <LoadingState label="Memuat pertanyaan..." />}

      {!loading && grup.length === 0 && (
        <Card>
          <EmptyState
            icon={ClipboardCheck}
            title="Belum ada pertanyaan evaluasi"
            description="Pengelola belum menyiapkan pertanyaan evaluasi untuk course ini."
          />
        </Card>
      )}

      {!loading && current && (
        <Card>
          <div className="border-b border-gray-100 bg-[#F7FAF9] px-6 py-4">
            <h2 className="text-[15px] font-bold capitalize text-[#1E293B]">
              {current.kategori}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#64748B]">
              Halaman {halaman + 1} dari {grup.length}
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {current.items.map((item, index) => (
              <div key={item.id_pertanyaan} className="px-6 py-5">
                <p className="text-[13px] font-bold leading-relaxed text-[#1E293B]">
                  {index + 1}. {item.teks_pertanyaan}
                </p>
                {item.tipe_pertanyaan === "teks" ? (
                  <textarea
                    rows={3}
                    value={jawaban[item.id_pertanyaan] ?? ""}
                    onChange={(event) =>
                      setJawabanFor(item.id_pertanyaan, event.target.value)
                    }
                    placeholder="Tulis masukan kamu..."
                    className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
                  />
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setJawabanFor(item.id_pertanyaan, value)}
                        aria-pressed={jawaban[item.id_pertanyaan] === value}
                        className={`h-9 w-9 rounded-full border text-[12px] font-bold transition ${
                          jawaban[item.id_pertanyaan] === value
                            ? "border-[#0E5C46] bg-[#0E5C46] text-white"
                            : "border-gray-200 bg-white text-[#64748B] hover:border-[#167A61]"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                    <span className="self-center px-2 text-[11px] text-[#94A3B8]">
                      1 = Tidak puas · 5 = Sangat puas
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {error && <p className="px-6 pb-2 text-[12px] text-red-600">{error}</p>}

          <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
            <button
              type="button"
              onClick={() => setHalaman(Math.max(0, halaman - 1))}
              disabled={halaman === 0}
              className="text-[12px] font-bold text-[#64748B] disabled:opacity-40"
            >
              Kembali
            </button>
            <PrimaryButton onClick={lanjut} disabled={busy}>
              {halaman < grup.length - 1 ? "Lanjutkan" : "Selesai"}
            </PrimaryButton>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function Evaluasi() {
  const { idJadwal } = useParams();
  return idJadwal ? <FormEvaluasi idJadwal={idJadwal} /> : <DaftarEvaluasi />;
}
