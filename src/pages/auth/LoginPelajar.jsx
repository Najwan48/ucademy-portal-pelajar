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
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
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
  const [ingat, setIngat] = useState(false);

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
    <div className="min-h-screen bg-[#F8FAFC] font-jakarta text-[#111827]">
      <NotificationPopup
        type={errorType}
        message={errorMsg}
        onClose={() => setErrorMsg(null)}
      />

      <div className="mx-auto flex min-h-screen max-w-[1040px] flex-col items-center justify-center px-6 py-10">
        <p className="mb-6 text-[15px] font-bold tracking-tight text-[#1F2D2B]">
          Sign up / Log In
        </p>

        <div className="w-full max-w-[920px] overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(17,110,99,0.08)]">
          <div className="grid min-h-[520px] lg:grid-cols-[1fr_1fr]">
            {/* Panel kiri — warna identik dengan header portal */}
            <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#116E63] to-[#238A7E] px-10 py-10 text-white lg:block">
              <img
                src="/mobile-assets/bg-mosque.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10"
              />
              <div className="relative">
                <p className="whitespace-nowrap text-[30px] font-extrabold tracking-tight text-white">
                  u-Cademy
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                  Portal Pelajar
                </p>
              </div>
              <img
                src="/mobile-assets/login-illustration.svg"
                alt=""
                className="absolute left-1/2 top-1/2 w-[70%] max-w-[340px] -translate-x-1/2 -translate-y-1/2 object-contain"
              />
            </section>

            {/* Panel kanan */}
            <section className="flex items-center justify-center bg-white p-6 lg:p-8">
              <div className="relative z-10 w-full max-w-[350px] rounded-[22px] border border-[#E5E7EB] bg-white p-6 shadow-[0_2px_12px_rgba(17,110,99,0.08)] lg:-ml-20">
                <h1 className="text-center text-[22px] font-extrabold text-[#111827]">
                  Masuk
                </h1>
                <p className="mt-1 text-center text-[11px] text-[#6B7280]">
                  Belum punya akun?{" "}
                  <Link to="/register" className="font-bold text-[#116E63] underline">
                    Daftar
                  </Link>
                </p>

                <form onSubmit={formik.handleSubmit} className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 focus-within:border-[#116E63] focus-within:ring-2 focus-within:ring-[#116E63]/15">
                    <UserRound size={15} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                    <input
                      name="identifier"
                      value={formik.values.identifier}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Email E-Portal"
                      disabled={loading}
                      className="h-10 w-full bg-transparent text-[12px] text-[#111827] outline-none placeholder:text-[#BDBDBD]"
                    />
                  </div>
                  {formik.touched.identifier && formik.errors.identifier && (
                    <p className="text-[10px] text-red-500">{formik.errors.identifier}</p>
                  )}

                  <div className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 focus-within:border-[#116E63] focus-within:ring-2 focus-within:ring-[#116E63]/15">
                    <LockKeyhole size={15} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                    <input
                      name="password"
                      type={lihat ? "text" : "password"}
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Password"
                      disabled={loading}
                      className="h-10 w-full bg-transparent text-[12px] text-[#111827] outline-none placeholder:text-[#BDBDBD]"
                    />
                    <button
                      type="button"
                      onClick={() => setLihat(!lihat)}
                      aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}
                      className="text-[#9CA3AF]"
                    >
                      {lihat ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {formik.touched.password && formik.errors.password && (
                    <p className="text-[10px] text-red-500">{formik.errors.password}</p>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-[#6B7280]">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={ingat}
                        onChange={(event) => setIngat(event.target.checked)}
                        className="h-3 w-3 accent-[#116E63]"
                      />
                      Remember me
                    </label>
                    <Link to="/forgot-password" className="italic hover:text-[#116E63]">
                      Forgot Password?
                    </Link>
                  </div>

                  <p className="text-[9px] leading-4 text-[#9CA3AF]">
                    I agree to <span className="text-[#116E63] underline">Terms of Service</span> and{" "}
                    <span className="text-[#116E63] underline">Privacy Policy</span>
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="h-10 w-full rounded-full bg-[#116E63] text-[12px] font-bold text-white transition hover:bg-[#0A4736] disabled:opacity-60"
                  >
                    {loading ? "Memproses..." : "Masuk"}
                  </button>
                </form>

                <div className="my-3 flex items-center gap-2 text-[10px] text-[#9CA3AF]">
                  <span className="h-px flex-1 bg-[#E5E7EB]" />
                  atau
                  <span className="h-px flex-1 bg-[#E5E7EB]" />
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={masukGoogle}
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-white text-[11px] font-semibold text-[#374151] transition hover:border-[#116E63]"
                  >
                    <GoogleIcon />
                    Masuk dengan Google
                  </button>
                  <button
                    type="button"
                    onClick={masukGuest}
                    className="h-9 w-full rounded-full border border-[#E5E7EB] bg-white text-[11px] font-semibold text-[#374151] transition hover:border-[#116E63]"
                  >
                    Login as Guest
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
