import { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { mahasiswaLoginSchema } from "../../schemas/authSchema";
import NotificationPopup from "../../components/ui/NotificationPopup";

export default function MobileLogin() {
  const { login, loading, errorMsg, errorType, setErrorMsg } = useAuth();
  const [lihat, setLihat] = useState(false);
  const [guest, setGuest] = useState(false);

  const formik = useFormik({
    initialValues: { identifier: "", password: "" },
    validationSchema: mahasiswaLoginSchema,
    onSubmit: (values) => login(values, "mahasiswa"),
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F5FAFA] font-jakarta">
      <svg
        viewBox="0 0 400 300"
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-[50vh] w-full"
      >
        <ellipse cx="330" cy="40" rx="120" ry="90" fill="rgba(178,232,220,0.60)" />
        <ellipse cx="230" cy="150" rx="150" ry="80" fill="rgba(178,232,220,0.40)" />
        <circle cx="70" cy="40" r="6" fill="rgba(48,156,130,0.55)" />
        <circle cx="100" cy="60" r="4" fill="rgba(48,156,130,0.45)" />
        <circle cx="40" cy="90" r="5" fill="rgba(48,156,130,0.55)" />
      </svg>

      <NotificationPopup
        type={errorType}
        message={errorMsg}
        onClose={() => setErrorMsg(null)}
      />

      <div className="relative mx-auto flex min-h-screen max-w-[440px] flex-col px-6 pb-12 pt-10">
        <img
          src="/mobile-assets/login-illustration.png"
          alt=""
          className="ml-[-12px] h-[22vh] w-[58%] object-contain"
        />

        <h1 className="mb-2.5 whitespace-pre-line text-[24px] font-extrabold leading-8 tracking-[-0.3px] text-[#111827]">
          {"Masuk dengan\nAkun E-Portal"}
        </h1>
        <p className="mb-8 whitespace-pre-line text-[14px] leading-5 text-[#6B7280]">
          {"Gunakan email dan password akun E-Portal UIKA Anda\nuntuk masuk ke u-Cademy."}
        </p>

        <form onSubmit={formik.handleSubmit} className="space-y-5">
          <div>
            <input
              name="identifier"
              value={formik.values.identifier}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Email E-Portal"
              disabled={loading}
              className={`h-12 w-full rounded-lg border bg-white px-4 text-[14px] text-[#111827] outline-none placeholder:text-[#BDBDBD] focus:border-[#116E63] ${
                formik.touched.identifier && formik.errors.identifier
                  ? "border-red-400"
                  : "border-[#E0E0E0]"
              }`}
            />
            {formik.touched.identifier && formik.errors.identifier && (
              <p className="mt-1 text-[12px] text-red-500">
                {formik.errors.identifier}
              </p>
            )}
          </div>

          <div>
            <div className="relative">
              <input
                name="password"
                type={lihat ? "text" : "password"}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Masukkan Password"
                disabled={loading}
                className={`h-12 w-full rounded-lg border bg-white px-4 pr-12 text-[14px] text-[#111827] outline-none placeholder:text-[#BDBDBD] focus:border-[#116E63] ${
                  formik.touched.password && formik.errors.password
                    ? "border-red-400"
                    : "border-[#E0E0E0]"
                }`}
              />
              <button
                type="button"
                onClick={() => setLihat(!lihat)}
                aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
              >
                {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="mt-1 text-[12px] text-red-500">
                {formik.errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full bg-[#116E63] text-[16px] font-bold tracking-[0.3px] text-white shadow-[0_4px_8px_rgba(17,110,99,0.25)] disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <button
            type="button"
            onClick={() => setGuest(true)}
            className="h-12 w-full rounded-full border-[1.5px] border-[#D1D5DB] bg-white text-[14px] font-medium text-[#374151]"
          >
            Login as Guest
          </button>
        </form>

        <div className="mt-auto pt-10 text-center text-[12px] text-[#9CA3AF]">
          <Link to="/register" className="font-bold text-[#116E63] hover:underline">
            Daftar
          </Link>
          {" · "}
          <Link to="/forgot-password" className="font-bold text-[#116E63] hover:underline">
            Lupa Password
          </Link>
        </div>
      </div>

      {guest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5">
          <div className="relative w-full max-w-[340px] rounded-2xl bg-white px-6 pb-6 pt-9 text-center shadow-xl">
            <button
              type="button"
              onClick={() => setGuest(false)}
              aria-label="Tutup"
              className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#116E63] text-xl leading-none text-white"
            >
              ×
            </button>
            <p className="whitespace-pre-line text-[15px] font-bold text-[#111827]">
              {"Silahkan daftar untuk\nmengakses fitur"}
            </p>
            <Link
              to="/register"
              className="mt-5 inline-block rounded-lg bg-[#116E63] px-6 py-2.5 text-[14px] font-bold text-white"
            >
              Daftar
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
