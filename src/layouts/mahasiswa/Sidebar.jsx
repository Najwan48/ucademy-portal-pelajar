import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CircleHelp,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  MessageCircle,
  Search,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import LogoutPopup from "../../components/ui/LogoutPopup";
import bgAside from "../../assets/images/bg-aside.svg";

const menuItems = [
  { name: "Dashboard", path: "/mahasiswa/dashboard", icon: LayoutDashboard },
  { name: "Short Course", path: "/mahasiswa/kursus", icon: BookOpen },
  { name: "Jadwal Kelas", path: "/mahasiswa/jadwal", icon: CalendarDays },
  { name: "Tugas & Kuis", path: "/mahasiswa/tugas", icon: ClipboardList },
  { name: "Forum Diskusi", path: "/mahasiswa/forum", icon: MessageCircle },
  { name: "Progres Belajar", path: "/mahasiswa/progres", icon: TrendingUp },
  { name: "Lihat Nilai", path: "/mahasiswa/nilai", icon: GraduationCap },
  { name: "Evaluasi", path: "/mahasiswa/evaluasi", icon: CircleHelp },
  { name: "Sertifikat", path: "/mahasiswa/sertifikat", icon: Award },
  { name: "Notifikasi", path: "/mahasiswa/notifikasi", icon: Bell },
  { name: "Pencarian", path: "/mahasiswa/cari", icon: Search },
  { name: "Profil", path: "/mahasiswa/profil", icon: UserRound },
  { name: "Bantuan", path: "/mahasiswa/bantuan", icon: CircleHelp },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  return (
    <>
      <LogoutPopup
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={logout}
      />

      <aside className="relative flex h-full w-[260px] flex-shrink-0 flex-col overflow-hidden bg-gradient-to-r from-[#167A61] to-[#0E5C46] px-5 py-8 text-white">
        <div className="mb-6 px-2">
          <h1 className="text-3xl font-black tracking-tight">u Academy</h1>
          <p className="mt-[2px] text-sm font-normal uppercase text-[#FCEEA7]">
            Pelajar
          </p>
        </div>

        <hr className="mb-6 border-white/10" />

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto pr-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-[14px] transition-all duration-200 ${
                  active
                    ? "bg-white font-semibold text-[#0E5C46] shadow-sm"
                    : "font-normal text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="relative -mx-5 -mb-8 flex h-[240px] items-end px-5 pb-8">
          <img
            src={bgAside}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-full w-full select-none object-cover object-bottom"
          />
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="relative z-10 w-full rounded-lg border border-red-500/30 bg-red-500/10 py-3 text-[15px] text-[#FECDD3] transition-all hover:border-red-500/40 hover:bg-red-500/20"
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
