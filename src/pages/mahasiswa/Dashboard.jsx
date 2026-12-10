import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Award,
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LockKeyhole,
  QrCode,
  Search,
  TrendingUp,
} from "lucide-react";
import { usePesertaDashboard } from "../../hooks/usePesertaDashboard";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import { Panel, SectionTitle, Chip } from "../../components/mahasiswa/MobileUI";

const saran = [
  "Kuis html",
  "Materi kalkukus",
  "Live class",
  "Materi pemprogram berbasis web",
];

const menu = [
  { label: "Kursus", path: "/mahasiswa/kursus", icon: BookOpen },
  { label: "Jadwal", path: "/mahasiswa/jadwal", icon: CalendarDays },
  { label: "Materi", path: "/mahasiswa/materi", icon: ClipboardList },
  { label: "Tugas\n&Kuis", path: "/mahasiswa/tugas", icon: ClipboardList },
  { label: "Progress\nbelajar", path: "/mahasiswa/progres", icon: TrendingUp },
  { label: "Lihat nilai", path: "/mahasiswa/nilai", icon: GraduationCap },
  { label: "Sertifikat", path: "/mahasiswa/sertifikat", icon: Award },
  { label: "Verifikasi", path: "/mahasiswa/sertifikat/verifikasi", icon: QrCode },
];

function CardSesi({ item }) {
  return (
    <Link
      to={`/mahasiswa/sesi/${item.id}`}
      className="block rounded-[20px] border border-[#E5E7EB] bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
    >
      <p className="text-[14px] font-bold text-[#111827]">{item.title}</p>
      <p className="mt-1 text-[12px] text-[#6B7280]">{item.pertemuan}</p>
      <p className="mt-2 text-[12px] font-bold text-[#116E63]">
        {item.date} · {item.time}
      </p>
      <p className="mt-1 text-[11px] text-[#9CA3AF]">{item.lecturer}</p>
    </Link>
  );
}

export default function MahasiswaDashboard() {
  const navigate = useNavigate();
  const guest = localStorage.getItem("user_role") === "guest";
  const { dashboard } = usePesertaDashboard(!guest);
  const [keyword, setKeyword] = useState("");
  const [adzan, setAdzan] = useState({ name: "Memuat...", time: "--:--" });
  const [publik, setPublik] = useState([]);
  const [popup, setPopup] = useState(false);

  useEffect(() => {
    const hari = new Date();
    const url = `https://api.myquran.com/v2/sholat/jadwal/1301/${hari.getFullYear()}/${hari.getMonth() + 1}/${hari.getDate()}`;
    fetch(url)
      .then((res) => res.json())
      .then((json) => {
        const jadwal = json?.data?.jadwal;
        if (jadwal) {
          const sekarang = new Date();
          const menit = sekarang.getHours() * 60 + sekarang.getMinutes();
          const urut = ["Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya"];
          const berikut =
            urut.map((nama) => ({ name: nama, time: jadwal[nama.toLowerCase()] }))
              .find((item) => {
                const [jam, menitValue] = (item.time || "00:00").split(":");
                return Number(jam) * 60 + Number(menitValue) > menit;
              }) || { name: "Subuh", time: jadwal.subuh };
          setAdzan(berikut);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!guest) return;
    let active = true;
    pesertaEkstraService.getPublicKursus()
      .then((data) => active && setPublik(data))
      .catch(() => active && setPublik([]));
    return () => {
      active = false;
    };
  }, [guest]);

  const cari = (event) => {
    event.preventDefault();
    navigate(guest ? "/mahasiswa/kursus" : `/mahasiswa/cari?q=${encodeURIComponent(keyword)}`);
  };

  const jadwal = dashboard.jadwal_hari_ini || [];
  const materi = dashboard.materi_terbaru || [];

  if (guest) {
    const tanggal = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    return (
      <div className="space-y-6">
        <section className="rounded-[20px] bg-white p-5 shadow-[0_2px_12px_rgba(17,110,99,0.08)]">
          <h2 className="mb-4 text-center text-[16px] font-bold text-[#111827]">
            Hari ini mau belajar apa ?
          </h2>
          <form onSubmit={cari} className="flex gap-2">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Cari materi, topik, atau soal apapun"
              className="h-11 flex-1 rounded-[20px] border border-[#E5E7EB] bg-[#F9FAFB] px-4 text-[14px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
            />
            <button type="submit" aria-label="Cari" className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#116E63] text-white">
              <Search size={18} aria-hidden="true" />
            </button>
          </form>
        </section>

        <Panel>
          <div className="grid grid-cols-4 gap-y-5 sm:grid-cols-8">
            {menu.map((item) => {
              const Icon = item.icon;
              const boleh =
                item.path === "/mahasiswa/kursus" ||
                item.path === "/mahasiswa/sertifikat/verifikasi";
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => (boleh ? navigate(item.path) : setPopup(true))}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <span className="relative flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-[#E5E7EB] text-[#116E63]">
                    <Icon size={26} strokeWidth={1.8} aria-hidden="true" className={boleh ? "" : "opacity-30"} />
                    {!boleh && (
                      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151]">
                        <LockKeyhole size={12} aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className={`whitespace-pre-line text-[12px] leading-4 ${boleh ? "font-medium text-[#111827]" : "text-[#9CA3AF]"}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[20px] bg-[#116E63] p-5 text-white shadow-[0_2px_12px_rgba(17,110,99,0.08)]">
            <p className="text-[13px] text-white/85">Jadwal hari ini</p>
            <p className="mt-2 text-[18px] font-bold capitalize">{tanggal}</p>
            <p className="mt-3 whitespace-pre-line text-[13px] leading-5">
              {"Kamu belum memilih kursus, yuk pilih untuk\nmenggunakan fitur lainnya"}
            </p>
            <Link to="/register" className="mt-4 inline-block text-[14px] font-bold underline">
              Isi sekarang
            </Link>
          </section>

          <Panel>
            <SectionTitle>Rekomendasi Kursus</SectionTitle>
            {publik.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-[#6B7280]">
                Belum ada kursus tersedia.
              </p>
            ) : (
              <div className="space-y-3">
                {publik.map((item, index) => (
                  <button
                    key={item.id || index}
                    type="button"
                    onClick={() => setPopup(true)}
                    className="flex w-full items-center gap-3 rounded-xl border border-[#E5E7EB] p-3 text-left"
                  >
                    <img
                      src={item.image || "/mobile-assets/Bookshelf.png"}
                      alt=""
                      className="h-14 w-14 rounded-lg object-cover"
                      onError={(event) => { event.currentTarget.src = "/mobile-assets/Bookshelf.png"; }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-bold text-[#111827]">
                        {item.title || "Judul Tidak Tersedia"}
                      </span>
                      <span className="mt-1 block text-[12px] text-[#6B7280]">
                        {item.dosen || item.lecturer || "-"}
                      </span>
                    </span>
                    <LockKeyhole size={15} className="ml-auto shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="fixed bottom-6 right-6 z-30 flex items-center rounded-xl bg-[#116E63] px-5 py-3 text-white shadow-[0_3px_10px_rgba(17,110,99,0.35)]">
          <span className="text-[11px] font-semibold">
            {`> Adzan berikutnya : ${adzan.name} (${adzan.time})`}
          </span>
          <img src="/mobile-assets/entypo_sound.png" alt="" aria-hidden="true" className="ml-3 h-5 w-5 brightness-0 invert" />
        </div>

        {popup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5">
            <div className="relative w-full max-w-sm rounded-2xl bg-white px-6 pb-6 pt-9 text-center shadow-xl">
              <button type="button" onClick={() => setPopup(false)} aria-label="Tutup" className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#116E63] text-xl leading-none text-white">×</button>
              <p className="whitespace-pre-line text-[15px] font-bold text-[#111827]">
                {"Silahkan daftar untuk\nmengakses fitur"}
              </p>
              <Link to="/register" className="mt-5 inline-block rounded-lg bg-[#116E63] px-6 py-2.5 text-[14px] font-bold text-white">Daftar</Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-[20px] bg-white p-5 shadow-[0_2px_12px_rgba(17,110,99,0.08)]">
        <h2 className="mb-4 text-center text-[16px] font-bold text-[#111827]">
          Hari ini mau belajar apa ?
        </h2>
        <form onSubmit={cari} className="flex gap-2">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Cari materi, topik, atau soal apapun"
            aria-label="Cari materi, topik, atau soal apapun"
            className="h-11 flex-1 rounded-[20px] border border-[#E5E7EB] bg-[#F9FAFB] px-4 text-[14px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
          />
          <button
            type="submit"
            aria-label="Cari"
            className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#116E63] text-white"
          >
            <Search size={18} aria-hidden="true" />
          </button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="self-center text-[14px] text-[#6B7280]">Misal</span>
          {saran.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => navigate(`/mahasiswa/cari?q=${encodeURIComponent(item)}`)}
              className="rounded-md bg-[#E8EFEA] px-3 py-1.5 text-[12px] font-medium text-[#6B7280]"
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <div className="relative overflow-hidden rounded-2xl bg-[#116E63] p-5 text-white shadow-[0_4px_12px_rgba(17,110,99,0.25)]">
        <img
          src="/mobile-assets/progress-illustration.jpg"
          alt=""
          aria-hidden="true"
          className="absolute -right-4 top-3 h-24 w-24 rounded-full object-cover opacity-25"
        />
        <p className="whitespace-pre-line text-[16px] font-bold leading-[22px]">
          {"Progress pembelajaran\nkamu"}
        </p>
        <p className="mt-2 max-w-[75%] whitespace-pre-line text-[13px] leading-[18px] text-white/90">
          {`Kamu menyelesaikan ${dashboard.progress?.completed_modules ?? 0} modul\npembelajaran bulan ini. Pertahankan\nsemangat kamu!`}
        </p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/30">
            <div
              className="h-full rounded-full bg-[#F5A623]"
              style={{ width: `${dashboard.progress?.percentage ?? 0}%` }}
            />
          </div>
          <span className="text-[13px] font-bold">
            {dashboard.progress?.percentage ?? 0}%
          </span>
        </div>
        <Link
          to="/mahasiswa/progres"
          className="mt-4 inline-block rounded-lg bg-white px-4 py-2 text-[13px] font-extrabold text-[#4B5563]"
        >
          Lihat progress
        </Link>
      </div>
      </div>

      <Panel>
        <div className="grid grid-cols-4 gap-y-5 sm:grid-cols-8">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.path}
                className="flex flex-col items-center gap-2 text-center"
              >
                <span className="flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-[#E5E7EB] text-[#116E63]">
                  <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="whitespace-pre-line text-[12px] font-medium leading-4 text-[#111827]">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
      <section>
        <SectionTitle>Jadwal hari ini</SectionTitle>
        {jadwal.length === 0 ? (
          <Panel className="py-8 text-center text-[13px] text-[#6B7280]">
            Tidak ada jadwal kursus hari ini.
          </Panel>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {jadwal.map((item, index) => (
              <CardSesi key={item.id || index} item={item} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionTitle>Materi terbaru</SectionTitle>
        {materi.length === 0 ? (
          <Panel className="py-8 text-center text-[13px] text-[#6B7280]">
            Belum ada materi terbaru.
          </Panel>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {materi.map((item, index) => (
              <Link
                key={item.id || index}
                to={`/mahasiswa/sesi/${item.id_sesi || item.sesi?.id_sesi || ""}`}
                className="block rounded-[20px] border border-[#E5E7EB] bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
              >
                <Chip>Pengajar Utama</Chip>
                <p className="mt-2 text-[14px] font-bold text-[#111827]">
                  {item.title}
                </p>
                <p className="mt-1 text-[12px] text-[#6B7280]">{item.course}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
      </div>

      <div className="fixed bottom-6 right-6 z-30 flex items-center rounded-xl bg-[#116E63] px-5 py-3 shadow-[0_3px_10px_rgba(17,110,99,0.35)]">
        <span className="text-[11px] font-semibold text-white">
          {`> Adzan berikutnya : ${adzan.name} (${adzan.time})`}
        </span>
        <img
          src="/mobile-assets/entypo_sound.png"
          alt=""
          aria-hidden="true"
          className="ml-3 h-5 w-5 brightness-0 invert"
        />
      </div>
    </div>
  );
}
