import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import { EmptyPanel, Loading, Panel } from "../../components/mahasiswa/MobileUI";

const hariPendek = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const hariPanjang = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const bulan = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const bulanPendek = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const kunci = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const tambahHari = (date, jumlah) => {
  const hasil = new Date(date);
  hasil.setDate(hasil.getDate() + jumlah);
  return hasil;
};

export default function JadwalKelas() {
  const [jadwal, setJadwal] = useState([]);
  const [loading, setLoading] = useState(true);
  const [minggu, setMinggu] = useState(0);
  const [pilih, setPilih] = useState(kunci(new Date()));
  const [bukaBulan, setBukaBulan] = useState(false);
  const [tahunPilihan, setTahunPilihan] = useState(() => new Date().getFullYear());

  useEffect(() => {
    let active = true;
    pesertaEkstraService
      .getJadwalKelas()
      .then((data) => active && setJadwal(data))
      .catch(() => active && setJadwal([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const sekarang = useMemo(() => new Date(), []);
  const awalMinggu = useMemo(() => {
    const hari = (sekarang.getDay() + 6) % 7;
    return tambahHari(sekarang, -hari + minggu * 7);
  }, [sekarang, minggu]);
  const hariMinggu = useMemo(
    () => Array.from({ length: 7 }, (_, i) => tambahHari(awalMinggu, i)),
    [awalMinggu],
  );
  const filtered = jadwal.filter((item) => item.date === pilih);
  const dipilih = new Date(`${pilih}T00:00:00`);
  const judul =
    kunci(sekarang) === pilih
      ? "Jadwal hari ini"
      : `Jadwal ${hariPanjang[dipilih.getDay()]}, ${dipilih.getDate()} ${bulanPendek[dipilih.getMonth()]}`;

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setTahunPilihan(awalMinggu.getFullYear());
          setBukaBulan(true);
        }}
        className="flex items-center gap-2 text-[16px] font-semibold text-[#111827]"
      >
        {bulan[awalMinggu.getMonth()]} {awalMinggu.getFullYear()}
        <ChevronRight size={18} aria-hidden="true" />
      </button>

      <Panel className="p-4">
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={() => setMinggu(minggu - 1)} aria-label="Minggu sebelumnya">
            <ChevronLeft size={20} className="text-[#9CA3AF]" />
          </button>
          <div className="flex flex-1 justify-around">
            {hariMinggu.map((tanggal) => {
              const aktif = kunci(tanggal) === pilih;
              return (
                <button
                  key={kunci(tanggal)}
                  type="button"
                  onClick={() => setPilih(kunci(tanggal))}
                  className={`flex h-[60px] w-11 flex-col items-center justify-center rounded-lg ${
                    aktif ? "bg-[#116E63] text-white" : "text-[#111827]"
                  }`}
                >
                  <span className="text-[11px] font-medium opacity-80">
                    {hariPendek[tanggal.getDay()]}
                  </span>
                  <span className="text-[18px] font-bold">{tanggal.getDate()}</span>
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => setMinggu(minggu + 1)} aria-label="Minggu berikutnya">
            <ChevronRight size={20} className="text-[#9CA3AF]" />
          </button>
        </div>
      </Panel>

      <h2 className="px-1 text-[16px] font-semibold text-[#111827]">{judul}</h2>

      {loading && <Loading label="Memuat data..." />}
      {!loading && filtered.length === 0 && (
        <EmptyPanel title="Tidak ada jadwal kelas pada tanggal ini." />
      )}

      {!loading && (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item, index) => (
          <Link
            key={item.id || index}
            to={`/mahasiswa/sesi/${item.id}`}
            className="flex gap-4 rounded-2xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
          >
            <img src="/mobile-assets/dosen.jpg" alt="" className="h-24 w-[120px] shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-bold text-[#111827]">{item.title}</p>
              <p className="mt-1 text-[12px] text-[#9CA3AF]">{item.pertemuan}</p>
              <p className="mt-1 text-[12px] font-bold text-[#EF4444]">{item.time}</p>
              <div className="mt-2 flex items-center gap-2">
                <img src={item.avatar || "/mobile-assets/dosen.jpg"} alt="" className="h-5 w-5 rounded-full object-cover" />
                <span className="truncate text-[14px] font-semibold text-[#111827]">{item.dosen}</span>
                <span className="text-[12px] text-[#9CA3AF]">Pengajar</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      )}

      {bukaBulan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5">
          <div className="w-full max-w-[340px] rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setTahunPilihan(tahunPilihan - 1)} aria-label="Tahun sebelumnya">
                <ChevronLeft size={20} />
              </button>
              <p className="text-[18px] font-bold">{tahunPilihan}</p>
              <button type="button" onClick={() => setTahunPilihan(tahunPilihan + 1)} aria-label="Tahun berikutnya">
                <ChevronRight size={20} />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {bulan.map((nama, index) => (
                <button
                  key={nama}
                  type="button"
                  onClick={() => {
                    const tanggal = new Date(tahunPilihan, index, 1);
                    setPilih(kunci(tanggal));
                    const hari = (tanggal.getDay() + 6) % 7;
                    const awal = tambahHari(tanggal, -hari);
                    const dasar = new Date(sekarang);
                    const hariIni = (dasar.getDay() + 6) % 7;
                    const dasarAwal = tambahHari(dasar, -hariIni);
                    setMinggu(Math.round((awal - dasarAwal) / (7 * 86400000)));
                    setBukaBulan(false);
                  }}
                  className="w-full rounded-lg bg-[#F8FAFC] px-2 py-3 text-center text-[14px] font-semibold text-[#4B5563]"
                >
                  {nama}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setBukaBulan(false)}
              className="mt-4 w-full rounded-lg bg-[#116E63] py-2.5 text-[14px] font-bold text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
