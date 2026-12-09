import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Camera,
  ChevronRight,
  CircleHelp,
  Info,
  KeyRound,
  Pencil,
} from "lucide-react";
import { useProfile } from "../../hooks/useProfile";
import { useAuth } from "../../hooks/useAuth";
import { profileService } from "../../services/profileService";
import { Panel, PrimaryButton } from "../../components/mahasiswa/MobileUI";

export default function Profil() {
  const { user, refreshUser } = useProfile();
  const { logout } = useAuth();
  const [tab, setTab] = useState("profil");
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ value: "" });
  const [pesan, setPesan] = useState(null);
  const [konfirmasi, setKonfirmasi] = useState(null);

  const avatar = user?.foto_profil
    ? `${import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"}/storage/foto-profil/${user.foto_profil}`
    : "/mobile-assets/guest-avatar-green.jpg";

  const bukaEdit = (field) => {
    setForm({ value: user?.[field] || "" });
    setEdit(field);
  };

  const simpan = async () => {
    const field = edit === "nama_lengkap" ? "nama_lengkap" : "email";
    try {
      await profileService.updateProfile({ [field]: form.value });
      await refreshUser();
      setPesan(field === "nama_lengkap" ? "Nama berhasil diperbarui!" : "Email berhasil diperbarui!");
      setEdit(null);
    } catch {
      setPesan("Gagal memperbarui profil");
      setEdit(null);
    }
  };

  const unggah = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await profileService.uploadFoto(file);
      await refreshUser();
      setPesan("Foto profil berhasil diperbarui!");
    } catch {
      setPesan("Gagal mengunggah foto profil");
    }
  };

  const settings = [
    { label: "Password", path: "/mahasiswa/profil/password", icon: KeyRound },
    { label: "Notifikasi", path: "/mahasiswa/notifikasi", icon: Bell },
    { label: "Bantuan", path: "/mahasiswa/bantuan", icon: CircleHelp },
    { label: "Tentang kami", path: "/mahasiswa/tentang", icon: Info },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-[16px] font-bold text-[#111827]">Profil Saya</h1>

      <div className="flex rounded-lg bg-white p-1 shadow-sm">
        {["profil", "pengaturan"].map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex-1 rounded-md py-2.5 text-[14px] font-semibold capitalize ${
              tab === key ? "text-[#116E63] underline underline-offset-8" : "text-[#6B7280]"
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      {pesan && (
        <p className="rounded-lg bg-[#E0F2F1] px-4 py-3 text-[12px] font-bold text-[#116E63]">
          {pesan}
        </p>
      )}

      {tab === "profil" && (
        <>
          <Panel className="flex flex-col items-center">
            <div className="relative">
              <img
                src={avatar}
                alt="Foto profil"
                className="h-24 w-24 rounded-full border-4 border-white object-cover"
              />
              <label className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-[#116E63] shadow">
                <Camera size={14} aria-hidden="true" />
                <input type="file" accept="image/*" onChange={unggah} className="hidden" aria-label="Ubah Foto" />
              </label>
            </div>
            <p className="mt-3 text-[13px] font-semibold text-[#116E63]">Ubah Foto</p>

            <div className="mt-5 w-full space-y-4">
              {[
                ["Nama Lengkap", user?.nama_lengkap],
                ["Email", user?.email],
                ["NPM", user?.nomor_induk],
                ["Tahun Angkatan", user?.angkatan || "-"],
                ["Fakultas", user?.fakultas || "-"],
                ["Program Studi", user?.prodi || "-"],
              ].map(([label, value]) => {
                const bisaEdit = label === "Nama Lengkap" || label === "Email";
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[12px] font-semibold text-[#6B7280]">{label}</label>
                      {bisaEdit && (
                        <button
                          type="button"
                          onClick={() => bukaEdit(label === "Nama Lengkap" ? "nama_lengkap" : "email")}
                          aria-label={`Ubah ${label}`}
                          className="text-[#116E63]"
                        >
                          <Pencil size={13} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <input
                      value={value || ""}
                      readOnly
                      disabled={!bisaEdit}
                      className={`mt-1.5 h-11 w-full rounded-lg border px-3 text-[13px] outline-none ${
                        bisaEdit
                          ? "border-[#E5E7EB] bg-white"
                          : "border-[#F3F4F6] bg-[#F3F4F6] text-[#4B5563]"
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setKonfirmasi("keluar")}
              className="mt-6 w-full rounded-lg border border-[#FCA5A5] bg-[#FEE2E2] py-3 text-[14px] font-semibold text-[#DC2626]"
            >
              Keluar dari Akun
            </button>
          </Panel>
        </>
      )}

      {tab === "pengaturan" && (
        <Panel className="divide-y divide-[#F3F4F6] p-0">
          {settings.map(({ label, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="flex items-center gap-3 px-4 py-4 text-[15px] text-[#374151]"
            >
              <Icon size={18} className="text-[#116E63]" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              <ChevronRight size={16} className="text-[#9CA3AF]" aria-hidden="true" />
            </Link>
          ))}
        </Panel>
      )}

      {edit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5">
          <div className="w-full max-w-[340px] rounded-2xl bg-white p-6 shadow-xl">
            <p className="text-center text-[18px] font-bold text-[#111827]">
              {edit === "nama_lengkap" ? "Ubah Nama" : "Ubah Email"}
            </p>
            <input
              value={form.value}
              onChange={(event) => setForm({ value: event.target.value })}
              className="mt-5 h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-[13px] outline-none focus:border-[#116E63]"
            />
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setEdit(null)}
                className="flex-1 rounded-lg border border-[#E5E7EB] py-2.5 text-[14px] font-semibold text-[#6B7280]"
              >
                Batal
              </button>
              <PrimaryButton className="flex-1" onClick={simpan}>Simpan</PrimaryButton>
            </div>
          </div>
        </div>
      )}

      {konfirmasi === "keluar" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5">
          <div className="w-full max-w-[340px] rounded-2xl bg-white p-6 text-center shadow-xl">
            <p className="text-[16px] font-bold text-[#111827]">Konfirmasi Keluar</p>
            <p className="mt-3 text-[13px] text-[#6B7280]">
              Yakin nggak nih mau keluar dari akun kamu?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setKonfirmasi(null)}
                className="flex-1 rounded-lg border border-[#E5E7EB] py-2.5 text-[13px] font-semibold text-[#6B7280]"
              >
                Batal
              </button>
              <PrimaryButton className="flex-1" onClick={logout}>Ya</PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
