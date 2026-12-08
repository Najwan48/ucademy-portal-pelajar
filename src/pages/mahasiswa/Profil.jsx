import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Camera,
  CircleHelp,
  Info,
  KeyRound,
  LogOut,
  Pencil,
} from "lucide-react";
import { useProfile } from "../../hooks/useProfile";
import { useAuth } from "../../hooks/useAuth";
import { profileService } from "../../services/profileService";
import {
  Card,
  PrimaryButton,
} from "../../components/mahasiswa/PageUI";

const avatarUrl = (foto) =>
  foto
    ? `${import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"}/storage/foto-profil/${foto}`
    : null;

export default function Profil() {
  const { user, loading, refreshUser } = useProfile();
  const { logout } = useAuth();
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ nama_lengkap: "", email: "" });
  const [busy, setBusy] = useState(false);
  const [pesan, setPesan] = useState(null);

  const initials = (user?.nama_lengkap || "P")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const bukaEdit = () => {
    setForm({
      nama_lengkap: user?.nama_lengkap || "",
      email: user?.email || "",
    });
    setEdit("profil");
    setPesan(null);
  };

  const simpan = async (event) => {
    event.preventDefault();
    setBusy(true);
    setPesan(null);
    try {
      await profileService.updateProfile(form);
      await refreshUser();
      setEdit(null);
      setPesan("Profil berhasil disimpan.");
    } catch (err) {
      setPesan(err.response?.data?.message || "Profil gagal disimpan.");
    } finally {
      setBusy(false);
    }
  };

  const unggahFoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      await profileService.uploadFoto(file);
      await refreshUser();
      setPesan("Foto profil berhasil diperbarui.");
    } catch {
      setPesan("Foto profil gagal diunggah.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  const keluar = () => {
    if (!window.confirm("Yakin ingin keluar dari akun ini?")) return;
    logout();
  };

  const settings = [
    { label: "Ubah Password", path: "/mahasiswa/profil/password", icon: KeyRound },
    { label: "Notifikasi", path: "/mahasiswa/notifikasi", icon: Bell },
    { label: "Bantuan", path: "/mahasiswa/bantuan", icon: CircleHelp },
    { label: "Tentang Kami", path: "/mahasiswa/tentang", icon: Info },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">Profil Pelajar</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">
          Kelola data diri dan pengaturan akun portal kamu.
        </p>
      </div>

      {pesan && (
        <p className="rounded-lg border border-[#A7C9BC] bg-[#EAF2EE] px-4 py-3 text-[13px] font-bold text-[#0E5C46]">
          {pesan}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#167A61] to-[#0E5C46] text-2xl font-bold text-white">
                {avatarUrl(user?.foto_profil) ? (
                  <img
                    src={avatarUrl(user.foto_profil)}
                    alt="Foto profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <label className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#0E5C46] text-white">
                <Camera size={13} aria-hidden="true" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={unggahFoto}
                  disabled={busy}
                  className="hidden"
                  aria-label="Ubah foto profil"
                />
              </label>
            </div>
            <div>
              <p className="text-[17px] font-bold text-[#1E293B]">
                {user?.nama_lengkap || (loading ? "Memuat..." : "Pelajar")}
              </p>
              <p className="mt-1 text-[13px] text-[#64748B]">
                {user?.email || "-"}
              </p>
              <p className="mt-1 text-[12px] font-bold text-[#167A61]">
                Nomor induk: {user?.nomor_induk || "-"}
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {[
              ["Nama lengkap", user?.nama_lengkap],
              ["Email", user?.email],
              ["Nomor induk", user?.nomor_induk],
              ["Fakultas", user?.fakultas || "-"],
              ["Program studi", user?.prodi || "-"],
              ["Tahun angkatan", user?.angkatan || "-"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#94A3B8]">{label}</p>
                  <p className="mt-1 text-[13px] font-bold text-[#1E293B]">
                    {value || "-"}
                  </p>
                </div>
                {(label === "Nama lengkap" || label === "Email") && (
                  <button
                    type="button"
                    onClick={bukaEdit}
                    aria-label={`Ubah ${label.toLowerCase()}`}
                    className="text-[#167A61] hover:text-[#0E5C46]"
                  >
                    <Pencil size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={keluar}
            className="mt-8 inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-[12px] font-bold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={14} aria-hidden="true" />
            Keluar dari akun
          </button>
        </Card>

        <Card className="h-fit py-2">
          <p className="px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-[#94A3B8]">
            Pengaturan
          </p>
          {settings.map(({ label, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="flex items-center gap-3 px-5 py-3.5 text-[13px] text-[#475569] transition hover:bg-[#F7FAF9] hover:text-[#0E5C46]"
            >
              <Icon size={16} className="text-[#167A61]" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </Card>
      </div>

      {edit === "profil" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={simpan}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-[16px] font-bold text-[#1E293B]">Ubah profil</h2>
            <label className="mt-5 block text-[12px] font-bold text-[#475569]" htmlFor="edit-nama">
              Nama lengkap
            </label>
            <input
              id="edit-nama"
              value={form.nama_lengkap}
              onChange={(event) =>
                setForm({ ...form, nama_lengkap: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61]"
            />
            <label className="mt-4 block text-[12px] font-bold text-[#475569]" htmlFor="edit-email">
              Email
            </label>
            <input
              id="edit-email"
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61]"
            />
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEdit(null)}
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-[12px] font-bold text-[#64748B]"
              >
                Batal
              </button>
              <PrimaryButton type="submit" disabled={busy}>
                Simpan
              </PrimaryButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
