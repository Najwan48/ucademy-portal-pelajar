import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  Home,
  Search,
  UserRound,
} from "lucide-react";
import { ProfileProvider, useProfile } from "../../hooks/useProfile";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";

const tabs = [
  { label: "Beranda", path: "/mahasiswa/dashboard", icon: Home },
  { label: "Kursus", path: "/mahasiswa/kursus", icon: BookOpen },
  { label: "Jadwal", path: "/mahasiswa/jadwal", icon: CalendarDays },
  { label: "Profil", path: "/mahasiswa/profil", icon: UserRound },
];

const judul = [
  ["/mahasiswa/dashboard", "Beranda"],
  ["/mahasiswa/kursus", "Kursus"],
  ["/mahasiswa/materi", "Materi Kursus"],
  ["/mahasiswa/jadwal", "Jadwal"],
  ["/mahasiswa/sesi", "Detail sesi"],
  ["/mahasiswa/tugas", "Tugas & Kuis"],
  ["/mahasiswa/forum", "Forum Diskusi"],
  ["/mahasiswa/evaluasi", "Evaluasi"],
  ["/mahasiswa/nilai", "Lihat Nilai"],
  ["/mahasiswa/progres", "Progress Belajar"],
  ["/mahasiswa/sertifikat/verifikasi", "Verifikasi Sertifikat"],
  ["/mahasiswa/sertifikat", "Sertifikat"],
  ["/mahasiswa/notifikasi", "Notifikasi"],
  ["/mahasiswa/cari", "Pencarian"],
  ["/mahasiswa/profil", "Profil"],
  ["/mahasiswa/bantuan", "Bantuan (FAQ)"],
  ["/mahasiswa/tentang", "Tentang Kami"],
];

function ShellInner() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useProfile();
  const [belumDibaca, setBelumDibaca] = useState(0);

  useEffect(() => {
    let active = true;
    pesertaEkstraService
      .getNotifikasi()
      .then((data) => active && setBelumDibaca(data.total))
      .catch(() => active && setBelumDibaca(0));
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const avatar = user?.foto_profil
    ? `${import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"}/storage/foto-profil/${user.foto_profil}`
    : "/mobile-assets/guest-avatar-green.jpg";

  const initials = (user?.nama_lengkap || "P")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const title =
    judul.find(([path]) => location.pathname.startsWith(path))?.[1] || "Beranda";
  const diTab = tabs.some((tab) => location.pathname === tab.path);

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] font-jakarta text-[#111827]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.06]"
        style={{ backgroundImage: "url(/mobile-assets/bg-pattern.png)", backgroundSize: "320px" }}
      />
      <header className="relative z-10 overflow-hidden rounded-b-[32px] bg-gradient-to-br from-[#24665A] to-[#45A493] px-5 pb-8 pt-5 text-white shadow-lg">
        <img
          src="/mobile-assets/bg-mosque.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="relative mx-auto flex max-w-[720px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {!diTab && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Kembali"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <p className="truncate text-[12px] text-white/80">
                Selamat datang, {user?.nama_lengkap || "Pelajar"}
              </p>
              <h1 className="truncate text-xl font-extrabold tracking-tight">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/mahasiswa/cari"
              aria-label="Cari"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15"
            >
              <Search size={18} aria-hidden="true" />
            </Link>
            <Link
              to="/mahasiswa/notifikasi"
              aria-label="Notifikasi"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15"
            >
              <Bell size={18} aria-hidden="true" />
              {belumDibaca > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[10px] font-bold text-white">
                  {belumDibaca > 99 ? "99+" : belumDibaca}
                </span>
              )}
            </Link>
            <Link
              to="/mahasiswa/profil"
              aria-label="Profil"
              className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white/60 bg-white text-[13px] font-extrabold text-[#116E63]"
            >
              {user?.foto_profil ? (
                <img src={avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[720px] px-4 pb-28 pt-6">
        <Outlet />
      </main>

      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-0 left-0 right-0 z-40 rounded-t-[24px] bg-[#116E63] px-2 pb-3 pt-2 shadow-[0_-4px_16px_rgba(0,0,0,0.12)]"
      >
        <div className="mx-auto flex max-w-[720px] items-center justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = location.pathname === tab.path;
            return (
              <button
                key={tab.path}
                type="button"
                onClick={() => navigate(tab.path)}
                aria-current={active ? "page" : undefined}
                className={`flex min-w-[70px] flex-col items-center gap-1 rounded-full px-4 py-2 text-[11px] font-bold transition ${
                  active ? "bg-[#238A7E] text-white" : "text-white/80"
                }`}
              >
                <Icon size={20} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function MobileShell() {
  return (
    <ProfileProvider>
      <ShellInner />
    </ProfileProvider>
  );
}
