import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  CircleHelp,
  ClipboardList,
  GraduationCap,
  Home,
  Info,
  LockKeyhole,
  MessageCircle,
  QrCode,
  Search,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { ProfileProvider, useProfile } from "../../hooks/useProfile";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import GuestLocked from "../../components/mahasiswa/GuestLocked";

const menu = [
  { label: "Beranda", path: "/mahasiswa/dashboard", icon: Home },
  { label: "Kursus", path: "/mahasiswa/kursus", icon: BookOpen },
  { label: "Materi", path: "/mahasiswa/materi", icon: ClipboardList },
  { label: "Jadwal", path: "/mahasiswa/jadwal", icon: CalendarDays },
  { label: "Tugas & Kuis", path: "/mahasiswa/tugas", icon: ClipboardList },
  { label: "Forum Diskusi", path: "/mahasiswa/forum", icon: MessageCircle },
  { label: "Progress belajar", path: "/mahasiswa/progres", icon: TrendingUp },
  { label: "Lihat nilai", path: "/mahasiswa/nilai", icon: GraduationCap },
  { label: "Evaluasi", path: "/mahasiswa/evaluasi", icon: CircleHelp },
  { label: "Sertifikat", path: "/mahasiswa/sertifikat", icon: Award },
  { label: "Verifikasi", path: "/mahasiswa/sertifikat/verifikasi", icon: QrCode },
];

const pengaturan = [
  { label: "Profil", path: "/mahasiswa/profil", icon: UserRound },
  { label: "Bantuan", path: "/mahasiswa/bantuan", icon: CircleHelp },
  { label: "Tentang kami", path: "/mahasiswa/tentang", icon: Info },
];

const judul = [
  ["/mahasiswa/dashboard", "Beranda"],
  ["/mahasiswa/kursus", "Kursus"],
  ["/mahasiswa/materi", "Materi Kursus"],
  ["/mahasiswa/jadwal", "Jadwal"],
  ["/mahasiswa/sesi", "Detail sesi"],
  ["/mahasiswa/tugas", "Tugas & Kuis"],
  ["/mahasiswa/forum", "Diskusi"],
  ["/mahasiswa/evaluasi", "Evaluasi"],
  ["/mahasiswa/nilai", "Lihat nilai"],
  ["/mahasiswa/progres", "Progress belajar"],
  ["/mahasiswa/sertifikat/verifikasi", "Verifikasi Sertifikat"],
  ["/mahasiswa/sertifikat", "Sertifikat"],
  ["/mahasiswa/notifikasi", "Notifikasi"],
  ["/mahasiswa/cari", "Pencarian"],
  ["/mahasiswa/profil", "Profil Saya"],
  ["/mahasiswa/bantuan", "Bantuan (FAQ)"],
  ["/mahasiswa/tentang", "Tentang Kami"],
];

function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useProfile();
  const [belumDibaca, setBelumDibaca] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifItems, setNotifItems] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const bellRef = useRef(null);
  const guest = localStorage.getItem("user_role") === "guest";
  const guestBoleh = (path) =>
    path.startsWith("/mahasiswa/dashboard") ||
    path.startsWith("/mahasiswa/kursus") ||
    path.startsWith("/mahasiswa/sertifikat/verifikasi");

  useEffect(() => {
    if (guest) return undefined;
    let active = true;
    pesertaEkstraService
      .getNotifikasi()
      .then((data) => active && setBelumDibaca(data.total))
      .catch(() => active && setBelumDibaca(0));
    return () => {
      active = false;
    };
  }, [location.pathname, guest]);

  // Tutup popup notifikasi kalau klik di luar / tekan Escape.
  useEffect(() => {
    if (!notifOpen) return undefined;
    const tutup = (event) => {
      if (bellRef.current && !bellRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    const escape = (event) => {
      if (event.key === "Escape") setNotifOpen(false);
    };
    document.addEventListener("mousedown", tutup);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", tutup);
      document.removeEventListener("keydown", escape);
    };
  }, [notifOpen]);

  const toggleNotif = async () => {
    if (notifOpen) {
      setNotifOpen(false);
      return;
    }
    setNotifOpen(true);
    setNotifLoading(true);
    try {
      const data = await pesertaEkstraService.getNotifikasi();
      setNotifItems(data.items);
      setBelumDibaca(data.total);
    } catch {
      setNotifItems([]);
    } finally {
      setNotifLoading(false);
    }
  };

  const bukaNotif = async (item) => {
    try {
      await pesertaEkstraService.markNotifikasiRead(item.id_notifikasi);
    } catch {
      /* abaikan */
    }
    setNotifItems((prev) => prev.filter((x) => x.id_notifikasi !== item.id_notifikasi));
    setBelumDibaca((prev) => Math.max(0, prev - 1));
    setNotifOpen(false);
    if (item.tipe === "forum" && item.id_referensi) {
      navigate(`/mahasiswa/forum/${item.id_referensi}`);
    } else if (item.tipe === "sertifikat") {
      navigate("/mahasiswa/sertifikat");
    }
  };

  const avatar = user?.foto_profil
    ? `${import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"}/storage/foto-profil/${user.foto_profil}`
    : "/mobile-assets/guest-avatar-green.jpg";
  const initials = (user?.nama_lengkap || "P")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  const title =
    judul.find(([path]) => location.pathname.startsWith(path))?.[1] || "Beranda";
  const diBeranda = location.pathname === "/mahasiswa/dashboard";

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-jakarta text-[#111827]">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-[264px] flex-col overflow-y-auto bg-gradient-to-b from-[#116E63] to-[#0E5C46] px-4 py-7 text-white">
        <div className="mb-7 flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white">
            <img src="/u-academy-icon.svg" alt="Logo u-Cademy" className="h-8 w-8" />
          </div>
          <div>
            <p className="text-[19px] font-extrabold tracking-tight">u-Cademy</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
              Portal Pelajar
            </p>
          </div>
        </div>

        <nav aria-label="Menu utama" className="space-y-1">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-white/50">
            Menu
          </p>
          {menu.map(({ label, path, icon: Icon }) => {
            const active = location.pathname.startsWith(path);
            return (
              <button
                key={path}
                type="button"
                onClick={() => navigate(path)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] transition ${
                  active
                    ? "bg-white font-bold text-[#116E63] shadow-sm"
                    : "text-white/80 hover:bg-white/10"
                }`}
              >
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                {label}
                {guest && !guestBoleh(path) && (
                  <LockKeyhole size={13} className="ml-auto opacity-60" aria-hidden="true" />
                )}
              </button>
            );
          })}

          <p className="px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-wider text-white/50">
            Pengaturan
          </p>
          {pengaturan.map(({ label, path, icon: Icon }) => {
            const active = location.pathname === path;
            return (
              <button
                key={path}
                type="button"
                onClick={() => navigate(path)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] transition ${
                  active
                    ? "bg-white font-bold text-[#116E63] shadow-sm"
                    : "text-white/80 hover:bg-white/10"
                }`}
              >
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                {label}
                {guest && !guestBoleh(path) && (
                  <LockKeyhole size={13} className="ml-auto opacity-60" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="ml-[264px] flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-6 border-b border-[#E5E7EB] bg-white px-8 py-4">
          <div className="flex items-center gap-4">
            {!diBeranda && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Kembali"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6] text-[#4B5563]"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            )}
            <div>
              <p className="text-[12px] text-[#6B7280]">
                {guest ? "Halo sobat" : `Selamat datang, ${user?.nama_lengkap || "Pelajar"}`}
              </p>
              <h1 className="text-[22px] font-extrabold text-[#111827]">{title}</h1>
            </div>
          </div>

          {guest ? (
            <Link
              to="/register"
              className="rounded-full bg-[#F5A623] px-5 py-2.5 text-[12px] font-bold text-white"
            >
              Daftar / Masuk
            </Link>
          ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/mahasiswa/cari"
              className="hidden items-center gap-2 rounded-lg border border-[#E5E7EB] px-4 py-2.5 text-[13px] text-[#9CA3AF] hover:border-[#116E63] md:flex"
            >
              <Search size={16} aria-hidden="true" />
              Cari materi, topik, atau soal apapun
            </Link>
            <div ref={bellRef} className="relative">
              <button
                type="button"
                onClick={toggleNotif}
                aria-haspopup="true"
                aria-expanded={notifOpen}
                aria-label="Notifikasi"
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#E0F2F1] text-[#116E63]"
              >
                <Bell size={18} aria-hidden="true" />
                {belumDibaca > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white">
                    {belumDibaca > 99 ? "99+" : belumDibaca}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-[340px] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3">
                    <p className="text-[13px] font-bold text-[#111827]">Notifikasi</p>
                    {belumDibaca > 0 && (
                      <span className="rounded-full bg-[#EF4444] px-2 py-0.5 text-[10px] font-bold text-white">
                        {belumDibaca} baru
                      </span>
                    )}
                  </div>
                  <div className="max-h-[320px] overflow-y-auto">
                    {notifLoading ? (
                      <p className="px-4 py-6 text-center text-[12px] text-[#6B7280]">
                        Memuat notifikasi...
                      </p>
                    ) : notifItems.length === 0 ? (
                      <p className="px-4 py-8 text-center text-[12px] text-[#9CA3AF]">
                        Belum ada notifikasi.
                      </p>
                    ) : (
                      notifItems.map((item) => (
                        <button
                          key={item.id_notifikasi}
                          type="button"
                          onClick={() => bukaNotif(item)}
                          className="flex w-full gap-3 border-b border-[#F3F4F6] bg-[#F0FDF4] px-4 py-3 text-left transition last:border-b-0 hover:bg-[#EAF7EF]"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D1E5E3] text-[#116E63]">
                            <Bell size={15} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2">
                              <span className="truncate text-[12px] font-bold text-[#111827]">
                                {item.judul || "Notifikasi"}
                              </span>
                              <span className="shrink-0 text-[10px] text-[#9CA3AF]">
                                {item.created_at
                                  ? new Date(item.created_at).toLocaleDateString("id-ID", {
                                      day: "numeric",
                                      month: "short",
                                    })
                                  : "-"}
                              </span>
                            </span>
                            <span className="mt-0.5 block line-clamp-2 text-[11px] leading-4 text-[#4B5563]">
                              {item.pesan || item.isi || "-"}
                            </span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <Link
              to="/mahasiswa/profil"
              className="flex items-center gap-3 rounded-full border border-[#E5E7EB] py-1.5 pl-3 pr-1.5"
            >
              <span className="text-right text-[13px] font-bold text-[#111827]">
                {user?.nama_lengkap || "Pelajar"}
              </span>
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#116E63] text-[12px] font-bold text-white">
                {user?.foto_profil ? (
                  <img src={avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </span>
            </Link>
          </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-8 py-8">
          {guest && !guestBoleh(location.pathname) ? <GuestLocked /> : <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default function DashboardShell() {
  return (
    <ProfileProvider>
      <Shell />
    </ProfileProvider>
  );
}
