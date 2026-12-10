import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
} from "lucide-react";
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
    <div className="relative min-h-screen overflow-hidden bg-[#E8ECE6] font-jakarta text-[#1F2D2B]">
      {/* daun dekoratif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        className="pointer-events-none absolute -bottom-10 right-0 h-72 w-96 opacity-[0.12]"
      >
        <path d="M40 280C120 240 200 160 280 40C250 140 180 230 40 280Z" fill="#2F5D4E" />
        <path d="M120 290C200 250 280 180 360 70C320 170 250 250 120 290Z" fill="#2F5D4E" />
        <path d="M20 200C90 180 150 120 190 30C170 120 110 180 20 200Z" fill="#2F5D4E" />
      </svg>

      <NotificationPopup
        type={errorType}
        message={errorMsg}
        onClose={() => setErrorMsg(null)}
      />

      <div className="relative mx-auto flex min-h-screen max-w-[1040px] flex-col items-center justify-center px-6 py-10">
        <p className="mb-6 text-[15px] font-bold tracking-tight">Sign up / Log In</p>

        <div className="relative w-full max-w-[920px] rounded-[28px] bg-[#DCE4DA] shadow-[0_22px_55px_rgba(31,54,43,0.18)]">
          <div className="grid min-h-[520px] lg:grid-cols-[1fr_1fr]">
            {/* Panel ilustrasi */}
            <section className="relative hidden overflow-hidden rounded-l-[28px] bg-gradient-to-br from-[#B9CDBF] to-[#D4E0D5] lg:block">
              <div className="absolute -left-16 top-6 h-72 w-72 rotate-[25deg] rounded-[100%_0_100%_0] bg-[#8FAE9C] opacity-70" />
              <div className="absolute -left-10 bottom-[-40px] h-80 w-80 rotate-[-15deg] rounded-[100%_0_100%_0] bg-[#7FA48F] opacity-60" />
              <div className="absolute right-[-40px] top-24 h-64 w-64 rotate-[140deg] rounded-[100%_0_100%_0] bg-[#A8C3B2] opacity-80" />
              <div className="absolute bottom-8 left-8 h-32 w-32 rotate-[70deg] rounded-[100%_0_100%_0] bg-[#93B39F] opacity-70" />

              <p className="absolute left-10 top-10 whitespace-nowrap font-serif text-[32px] font-semibold tracking-wide text-white/90">
                u-Cademy
              </p>
              <img
                src="/mobile-assets/login-illustration.svg"
                alt=""
                className="absolute left-1/2 top-1/2 w-[70%] max-w-[340px] -translate-x-1/2 -translate-y-1/2 object-contain opacity-95"
              />
            </section>

            {/* Panel kanan */}
            <section className="flex items-center justify-center rounded-r-[28px] p-6 lg:p-8">
              <div className="relative z-10 w-full max-w-[350px] rounded-[22px] bg-white/90 p-6 shadow-[0_18px_40px_rgba(17,50,40,0.18)] backdrop-blur-sm lg:-ml-20">
                <h1 className="text-center text-[22px] font-extrabold text-[#1F2D2B]">
                  Masuk
                </h1>
                <p className="mt-1 text-center text-[11px] text-[#6B7280]">
                  Belum punya akun?{" "}
                  <Link to="/register" className="font-bold text-[#0E5C46] underline">
                    Daftar
                  </Link>
                </p>

                <form onSubmit={formik.handleSubmit} className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white/80 px-4">
                    <UserRound size={15} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                    <input
                      name="identifier"
                      value={formik.values.identifier}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Email E-Portal"
                      disabled={loading}
                      className="h-10 w-full bg-transparent text-[12px] outline-none placeholder:text-[#BDBDBD]"
                    />
                  </div>
                  {formik.touched.identifier && formik.errors.identifier && (
                    <p className="text-[10px] text-red-500">{formik.errors.identifier}</p>
                  )}

                  <div className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white/80 px-4">
                    <LockKeyhole size={15} className="shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                    <input
                      name="password"
                      type={lihat ? "text" : "password"}
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Password"
                      disabled={loading}
                      className="h-10 w-full bg-transparent text-[12px] outline-none placeholder:text-[#BDBDBD]"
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

                  <div className="flex items-center justify-between text-[10px]">
                    <label className="flex items-center gap-1.5 text-[#6B7280]">
                      <input
                        type="checkbox"
                        checked={ingat}
                        onChange={(event) => setIngat(event.target.checked)}
                        className="h-3 w-3 accent-[#0E5C46]"
                      />
                      Remember me
                    </label>
                    <Link to="/forgot-password" className="italic text-[#6B7280] hover:text-[#0E5C46]">
                      Forgot Password?
                    </Link>
                  </div>

                  <p className="text-[9px] leading-4 text-[#9CA3AF]">
                    I agree to <span className="text-[#0E5C46] underline">Terms of Service</span> and{" "}
                    <span className="text-[#0E5C46] underline">Privacy Policy</span>
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="h-10 w-full rounded-full bg-[#173F37] text-[12px] font-semibold text-white transition hover:bg-[#0E5C46] disabled:opacity-60"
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
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-white text-[11px] font-semibold text-[#374151] transition hover:border-[#0E5C46]"
                  >
                    <GoogleIcon />
                    Masuk dengan Google
                  </button>
                  <button
                    type="button"
                    onClick={masukGuest}
                    className="h-9 w-full rounded-full border border-[#E5E7EB] bg-white text-[11px] font-semibold text-[#374151] transition hover:border-[#0E5C46]"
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
