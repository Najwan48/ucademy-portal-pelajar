import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { profileService } from "../../services/profileService";
import { useNotification } from "../../context/NotificationContext";
import { Panel, PrimaryButton } from "../../components/mahasiswa/MobileUI";

export default function UbahPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    old_password: "",
    new_password: "",
    new_password_confirmation: "",
  });
  const { showError, showSuccess, showWarning, showConfirm } = useNotification();

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const simpan = async () => {
    if (!form.old_password || !form.new_password || !form.new_password_confirmation) {
      showWarning("Semua kolom password harus diisi.");
      return;
    }
    if (form.new_password.length < 8) {
      showWarning("Password baru minimal 8 karakter.");
      return;
    }
    if (form.new_password !== form.new_password_confirmation) {
      showWarning("Konfirmasi password baru tidak cocok.");
      return;
    }
    showConfirm(
      "Yakin nggak nih mau ubah password kamu?",
      "Konfirmasi",
      konfirmasi,
    );
  };

  const konfirmasi = async () => {
    try {
      await profileService.changePassword(form);
      showSuccess("Password berhasil diubah!");
      setForm({ old_password: "", new_password: "", new_password_confirmation: "" });
    } catch (err) {
      showError(err.response?.data?.message || "Gagal mengubah password");
    }
  };

  return (
    <div className="space-y-5">
      <Panel className="bg-[#F3F4F6]">
        <p className="text-[14px] font-semibold text-[#4A4A4A]">Keamanan Akun</p>
        <p className="mt-2 text-[14px] leading-[22px] text-[#4B5563]">
          Ubah password secara berkala untuk menjaga keamanan akun Anda. Sangat
          disarankan untuk menggunakan kombinasi huruf dan angka yang unik.
        </p>
        <button
          type="button"
          onClick={() => {
            const target = document.getElementById("old_password");
            target?.scrollIntoView({ behavior: "smooth", block: "center" });
            target?.focus({ preventScroll: true });
          }}
          className="mt-4 rounded-full bg-[#116E63] px-5 py-2.5 text-[14px] font-semibold text-white"
        >
          Ubah Password
        </button>
      </Panel>

      <Panel>
        {[
          ["old_password", "Password Lama", "Masukkan password lama"],
          ["new_password", "Password Baru", "Masukkan password baru"],
          ["new_password_confirmation", "Konfirmasi Password Baru", "Konfirmasi password baru"],
        ].map(([key, label, placeholder]) => (
          <div key={key} className="mb-4 last:mb-0">
            <label className="text-[14px] font-semibold text-[#374151]" htmlFor={key}>
              {label}
            </label>
            <input
              id={key}
              type="password"
              value={form[key]}
              onChange={update(key)}
              placeholder={placeholder}
              className="mt-2 h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
            />
          </div>
        ))}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/mahasiswa/profil")}
            className="flex-1 rounded-lg border border-[#D1D5DB] py-2.5 text-[14px] font-semibold text-[#4B5563]"
          >
            Batal
          </button>
          <PrimaryButton className="flex-1" onClick={simpan}>
            Simpan
          </PrimaryButton>
        </div>
      </Panel>
    </div>
  );
}
