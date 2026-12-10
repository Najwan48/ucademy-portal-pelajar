import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { mahasiswaLoginSchema } from "../../schemas/authSchema";
import NotificationPopup from "../../components/ui/NotificationPopup";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1a6 6 0 0 1-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" />
      <path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6z" />
      <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6A6 6 0 0 1 12 6z" />
    </svg>
  );
}

export default function LoginPelajar() {
  const { login, loading, errorMsg, errorType, setErrorMsg } = useAuth();
  const navigate = useNavigate();
  const [lihat, setLihat] = useState(false);

  const formik = useFormik({
    initialValues: { identifier: "", password: "" },
    validationSchema: mahasiswaLoginSchema,
    onSubmit: (values) => login(values, "mahasiswa"),
  });

  const masukGuest = () => {
    localStorage.removeItem("user_token");
    localStorage.setItem("user_role", "guest");
    navigate("/mahasiswa/dashboard");
  };

  const masukGoogle = () => {
    window.location.href = `${API_BASE}/auth/google/redirect?source=web`;
  };

  return (
    <div className="grid min-h-screen bg-[#F8FAFC] font-jakarta lg:grid-cols-[0.95fr_1.05fr]">
      <NotificationPopup
        type={errorType}
        message={errorMsg}
        onClose={() => setErrorMsg(null)}
      />

      <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#116E63] via-[#0E5C46] to-[#238A7E] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <img
          src="/mobile-assets/bg-mosque.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-20"
        />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <UserRound size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[20px] font-extrabold tracking-tight">u-Cademy</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                Portal Pelajar
              </p>
            </div>
          </div>

          <h2 className="mt-10 max-w-md text-[32px] font-extrabold leading-[1.15]">
            Belajar short course jadi lebih mudah diakses.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-white/80">
            Gunakan email dan password akun E-Portal UIKA Anda untuk masuk ke
            u-Cademy.
          </p>

          <img
            src="/mobile-assets/login-illustration.svg"
            alt=""
            className="mt-6 w-full max-w-sm object-contain"
          />
        </div>

        <p className="relative text-[12px] text-white/60">
          © 2026 u-Cademy. All rights reserved.
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-6 lg:py-8">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 lg:hidden">
            <p className="text-[20px] font-extrabold text-[#116E63]">u-Cademy</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Portal Pelajar
            </p>
          </div>

          <h1 className="text-[26px] font-extrabold text-[#111827]">Masuk</h1>
          <p className="mt-2 text-[14px] leading-6 text-[#6B7280]">
            Masuk dengan akun E-Portal untuk mengakses kursus, materi, tugas, dan
            progres belajar kamu.
          </p>

          <form onSubmit={formik.handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="flex items-center gap-2 text-[13px] font-bold text-[#374151]" htmlFor="identifier">
                <UserRound size={15} className="text-[#116E63]" aria-hidden="true" />
                Email E-Portal
              </label>
              <input
                id="identifier"
                name="identifier"
                autoComplete="username"
                value={formik.values.identifier}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Email E-Portal"
                disabled={loading}
                className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-4 text-[14px] outline-none transition placeholder:text-[#BDBDBD] focus:border-[#116E63] focus:ring-2 focus:ring-[#116E63]/15 ${
                  formik.touched.identifier && formik.errors.identifier
                    ? "border-red-400"
                    : "border-[#E0E0E0]"
                }`}
              />
              {formik.touched.identifier && formik.errors.identifier && (
                <p className="mt-1 text-[12px] text-red-500">{formik.errors.identifier}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-[13px] font-bold text-[#374151]" htmlFor="password">
                <LockKeyhole size={15} className="text-[#116E63]" aria-hidden="true" />
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  name="password"
                  type={lihat ? "text" : "password"}
                  autoComplete="current-password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Masukkan Password"
                  disabled={loading}
                  className={`h-11 w-full rounded-lg border bg-white px-4 pr-12 text-[14px] outline-none transition placeholder:text-[#BDBDBD] focus:border-[#116E63] focus:ring-2 focus:ring-[#116E63]/15 ${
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
                <p className="mt-1 text-[12px] text-red-500">{formik.errors.password}</p>
              )}
            </div>

            <div className="text-right">
              <Link to="/forgot-password" className="text-[13px] font-bold text-[#116E63] hover:underline">
                Lupa Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-lg bg-[#116E63] text-[15px] font-bold text-white shadow-[0_4px_8px_rgba(17,110,99,0.25)] transition hover:bg-[#0C544B] disabled:opacity-60"
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[12px] text-[#9CA3AF]">
            <span className="h-px flex-1 bg-[#E5E7EB]" />
            atau
            <span className="h-px flex-1 bg-[#E5E7EB]" />
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={masukGoogle}
              className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-[#E0E0E0] bg-white text-[14px] font-semibold text-[#374151] transition hover:border-[#116E63]"
            >
              <GoogleIcon />
              Masuk dengan Google
            </button>
            <button
              type="button"
              onClick={masukGuest}
              className="h-11 w-full rounded-lg border border-[#E0E0E0] bg-white text-[14px] font-semibold text-[#374151] transition hover:border-[#116E63]"
            >
              Login as Guest
            </button>
          </div>

          <p className="mt-5 text-center text-[13px] text-[#6B7280]">
            Belum punya akun?{" "}
            <Link to="/register" className="font-bold text-[#116E63] hover:underline">
              Daftar
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
