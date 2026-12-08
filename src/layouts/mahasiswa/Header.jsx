import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell } from "lucide-react";
import { useProfile } from "../../hooks/useProfile";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";

const judulHalaman = [
  ["/mahasiswa/dashboard", "Dashboard Pelajar"],
  ["/mahasiswa/kursus", "Short Course"],
  ["/mahasiswa/jadwal", "Jadwal Kelas"],
  ["/mahasiswa/sesi", "Detail Pertemuan"],
  ["/mahasiswa/tugas", "Tugas & Kuis"],
  ["/mahasiswa/forum", "Forum Diskusi"],
  ["/mahasiswa/evaluasi", "Evaluasi Pengajar"],
  ["/mahasiswa/nilai", "Lihat Nilai"],
  ["/mahasiswa/progres", "Progres Belajar"],
  ["/mahasiswa/sertifikat/verifikasi", "Verifikasi Sertifikat"],
  ["/mahasiswa/sertifikat", "Sertifikat"],
  ["/mahasiswa/notifikasi", "Notifikasi"],
  ["/mahasiswa/cari", "Pencarian"],
  ["/mahasiswa/profil", "Profil Pelajar"],
  ["/mahasiswa/bantuan", "Bantuan"],
  ["/mahasiswa/tentang", "Tentang Kami"],
];

export default function Header() {
  const location = useLocation();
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

  const fullName = user?.nama_lengkap || user?.name || "";
  const initials = fullName
    ? fullName
        .split(" ")
        .filter(Boolean)
        .map((name) => name[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "P";

  const title =
    judulHalaman.find(([path]) => location.pathname.startsWith(path))?.[1] ||
    "Portal Pelajar";

  return (
    <header className="flex items-center justify-between gap-4">
      <div>
        <p className="mb-0.5 text-sm font-semibold text-[#64748B]">
          Assalamu&apos;alaikum{fullName ? `, ${fullName}` : "."}
        </p>
        <h2 className="text-3xl font-bold leading-tight text-[#1E293B]">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          to="/mahasiswa/notifikasi"
          aria-label={`Notifikasi${belumDibaca ? `, ${belumDibaca} belum dibaca` : ""}`}
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-[#475569] shadow-sm transition hover:text-[#0E5C46]"
        >
          <Bell size={18} aria-hidden="true" />
          {belumDibaca > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {belumDibaca > 99 ? "99+" : belumDibaca}
            </span>
          )}
        </Link>
        <Link
          to="/mahasiswa/profil"
          className="flex items-center gap-2.5 rounded-full border border-gray-100 bg-white px-4 py-2 shadow-sm transition hover:border-[#A7C9BC]"
        >
          <div className="text-right">
            <p className="text-sm font-bold leading-none text-[#1E293B]">
              Pelajar
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {fullName || "Memuat..."}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-[#167A61] to-[#0E5C46] text-base text-white">
            {initials}
          </div>
        </Link>
      </div>
    </header>
  );
}
