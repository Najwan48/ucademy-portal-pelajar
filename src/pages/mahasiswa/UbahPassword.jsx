import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, LockKeyhole } from "lucide-react";
import { profileService } from "../../services/profileService";
import { Card, PageIntro, PrimaryButton } from "../../components/mahasiswa/PageUI";

export default function UbahPassword() {
  const [form, setForm] = useState({
    old_password: "",
    new_password: "",
    new_password_confirmation: "",
  });
  const [busy, setBusy] = useState(false);
  const [pesan, setPesan] = useState(null);
  const [sukses, setSukses] = useState(false);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const simpan = async (event) => {
    event.preventDefault();
    if (form.new_password.length < 8) {
      setSukses(false);
      setPesan("Password baru minimal 8 karakter.");
      return;
    }
    if (form.new_password !== form.new_password_confirmation) {
      setSukses(false);
      setPesan("Konfirmasi password baru tidak cocok.");
      return;
    }
    setBusy(true);
    setPesan(null);
    try {
      await profileService.changePassword(form);
      setSukses(true);
      setPesan("Password berhasil diubah.");
      setForm({
        old_password: "",
        new_password: "",
        new_password_confirmation: "",
      });
    } catch (err) {
      setSukses(false);
      const errors = err.response?.data?.errors;
      setPesan(
        errors
          ? Object.values(errors).flat()[0]
          : err.response?.data?.message || "Password gagal diubah.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageIntro
        title="Ubah Password"
        description="Gunakan password yang kuat dan jangan bagikan kepada siapapun."
        action={
          <Link
            to="/mahasiswa/profil"
            className="text-[12px] font-bold text-[#167A61] hover:underline"
          >
            Kembali ke profil
          </Link>
        }
      />

      <Card className="p-6">
        <div className="flex items-start gap-3 rounded-xl bg-[#EAF2EE] p-4">
          <LockKeyhole size={18} className="mt-0.5 shrink-0 text-[#0E5C46]" aria-hidden="true" />
          <p className="text-[13px] leading-relaxed text-[#475569]">
            Demi keamanan akun, pengelola u Academy tidak akan pernah meminta
            password kamu lewat email atau pesan singkat.
          </p>
        </div>

        <form onSubmit={simpan} className="mt-6 space-y-4">
          {[
            ["old_password", "Password saat ini"],
            ["new_password", "Password baru"],
            ["new_password_confirmation", "Ulangi password baru"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-[12px] font-bold text-[#475569]" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                type="password"
                value={form[key]}
                onChange={update(key)}
                autoComplete={key === "old_password" ? "current-password" : "new-password"}
                className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
              />
            </div>
          ))}

          {pesan && (
            <p
              className={`text-[12px] font-bold ${sukses ? "text-[#0E5C46]" : "text-red-600"}`}
            >
              {pesan}
            </p>
          )}

          <PrimaryButton type="submit" disabled={busy} className="w-full">
            <KeyRound size={15} aria-hidden="true" />
            Simpan password baru
          </PrimaryButton>
        </form>
      </Card>
    </div>
  );
}
