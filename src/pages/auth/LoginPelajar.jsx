import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { Eye, EyeOff, UserRound } from "lucide-react";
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
    <div className="relative min-h-screen overflow-hidden bg-[#173F37] font-jakarta">
      {/* Dekorasi latar */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#2B6257] opacity-60" />
        <div className="absolute -right-20 top-10 h-80 w-80 rounded-full bg-[#2B6257] opacity-40" />
        <div className="absolute bottom-[-120px] left-1/3 h-96 w-96 rounded-full bg-[#2B6257] opacity-40" />
        <div className="absolute right-10 top-1/2 h-3 w-3 rounded-full bg-[#8FC4BA] opacity-50" />
        <div className="absolute left-10 top-1/3 h-2 w-2 rounded-full bg-[#8FC4BA] opacity-40" />
      </div>

      <NotificationPopup
        type={errorType}
        message={errorMsg}
        onClose={() => setErrorMsg(null)}
      />

      <div className="relative mx-auto flex min-h-screen max-w-[1080px] items-center px-6 py-8">
        <div className="grid w-full overflow-hidden rounded-[32px] bg-white shadow-[0_24px_70px_rgba(0,0,0,0.35)] lg:grid-cols-[0.88fr_1.12fr]">
          {/* Panel kiri */}
          <section className="relative hidden bg-white px-10 py-9 lg:block">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#116E63] text-white">
                <UserRound size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[17px] font-extrabold tracking-tight text-[#116E63]">u-Cademy</p>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
                  Portal Pelajar
                </p>
              </div>
            </div>

            <div className="relative mx-auto mt-6 flex h-[430px] w-full max-w-[400px] items-center justify-center rounded-[48%_52%_42%_58%/55%_45%_55%_45%] bg-[#DCEBE7]">
              <img
                src="/mobile-assets/login-illustration.svg"
                alt=""
                className="w-[78%] object-contain"
              />
            </div>

            <div className="mt-4 text-[9px] leading-4 text-[#9CA3AF]">
              <p>© 2026 u-Cademy. All rights reserved.</p>
              <p>Powered by u Academy</p>
            </div>
          </section>

          {/* Panel kanan */}
          <section className="relative bg-[#1E4F45] px-8 py-10 text-white lg:px-14">
            {/* lengkungan putih menggantung ke panel kanan */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-10 hidden h-[120%] w-40 rounded-[50%] bg-white lg:block"
            />

            <div className="relative mx-auto max-w-[380px] lg:ml-8">
              <h1 className="text-[34px] font-semibold tracking-tight">Login</h1>
              <p className="mt-2 text-[12px] leading-5 text-white/60">
                Masuk dengan akun E-Portal untuk mengakses kursus, materi, tugas,
                dan progres belajar kamu.
              </p>

              <form onSubmit={formik.handleSubmit} className="mt-7 space-y-4">
                <div>
                  <label className="text-[12px] font-semibold text-white/85" htmlFor="identifier">
                    Email E-Portal
                  </label>
                  <input
                    id="identifier"
                    name="identifier"
                    autoComplete="username"
                    value={formik.values.identifier}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="Enter your username"
                    disabled={loading}
                    className={`mt-2 h-11 w-full rounded-full border border-white/10 bg-[#143A32] px-5 text-[13px] text-white outline-none transition placeholder:text-white/35 focus:border-[#8FC4BA] ${
                      formik.touched.identifier && formik.errors.identifier
                        ? "border-red-400"
                        : ""
                    }`}
                  />
                  {formik.touched.identifier && formik.errors.identifier && (
                    <p className="mt-1 text-[11px] text-red-300">{formik.errors.identifier}</p>
                  )}
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-white/85" htmlFor="password">
                    Password
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="password"
                      name="password"
                      type={lihat ? "text" : "password"}
                      autoComplete="current-password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Enter your password"
                      disabled={loading}
                      className={`h-11 w-full rounded-full border border-white/10 bg-[#143A32] px-5 pr-12 text-[13px] text-white outline-none transition placeholder:text-white/35 focus:border-[#8FC4BA] ${
                        formik.touched.password && formik.errors.password
                          ? "border-red-400"
                          : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setLihat(!lihat)}
                      aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50"
                    >
                      {lihat ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {formik.touched.password && formik.errors.password && (
                    <p className="mt-1 text-[11px] text-red-300">{formik.errors.password}</p>
                  )}
                </div>

                <div className="text-right">
                  <Link to="/forgot-password" className="text-[11px] italic text-white/50 hover:text-white">
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-full bg-[#6FB0A4] text-[13px] font-semibold text-white transition hover:bg-[#86C2B7] disabled:opacity-60"
                >
                  {loading ? "Memproses..." : "Masuk"}
                </button>
              </form>

              <div className="my-4 flex items-center gap-3 text-[10px] text-white/40">
                <span className="h-px flex-1 bg-white/15" />
                atau
                <span className="h-px flex-1 bg-white/15" />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={masukGoogle}
                  className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-white/25 text-[12px] font-medium text-white transition hover:bg-white/10"
                >
                  <GoogleIcon />
                  Masuk dengan Google
                </button>
                <button
                  type="button"
                  onClick={masukGuest}
                  className="h-11 w-full rounded-full border border-white/25 text-[12px] font-medium text-white transition hover:bg-white/10"
                >
                  Login as Guest
                </button>
              </div>

              <p className="mt-5 text-center text-[11px] text-white/70">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="font-semibold text-[#9FD2C8] underline">
                  Register Now
                </Link>
              </p>

              <div className="mt-7 flex items-end justify-between gap-4 border-t border-white/10 pt-4 text-[9px] text-white/40">
                <a href="#" className="underline">Terms and Services</a>
                <p className="text-right leading-4">
                  Have a problem? Contact us at
                  <br />
                  ucademyofficial@gmail.com
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
