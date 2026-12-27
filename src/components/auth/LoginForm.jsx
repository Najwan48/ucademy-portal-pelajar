import { useFormik } from "formik";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { mahasiswaLoginSchema } from "../../schemas/authSchema";
import Input from "../ui/Input";
import Button from "../ui/Button";
import NotificationPopup from "../ui/NotificationPopup";
import { useNotification } from "../../context/NotificationContext";
import { EPORTAL_URL } from "../../config/eportal";

// Setel VITE_GOOGLE_ENABLED=true / VITE_SSO_ENABLED=true setelah kredensial
// kampus diisi di .env backend. Secara default nonaktif di mode demo lokal.
const GOOGLE_AKTIF = import.meta.env.VITE_GOOGLE_ENABLED === "true";
const SSO_AKTIF = import.meta.env.VITE_SSO_ENABLED === "true";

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

// Desain form login disamakan dengan login Dosen (kartu putih di AuthLayout).
export default function LoginForm({ role = "mahasiswa" }) {
  const { login, loading, errorMsg, errorType, setErrorMsg } = useAuth();
  const { showWarning } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.errorMsg) {
      setErrorMsg(location.state.errorMsg);
      window.history.replaceState({}, document.title);
    }
  }, [location, setErrorMsg]);

  const formik = useFormik({
    initialValues: { identifier: "", password: "" },
    validationSchema: mahasiswaLoginSchema,
    onSubmit: (values) => {
      login(values, role);
    },
  });

  const masukGuest = () => {
    localStorage.removeItem("user_token");
    localStorage.setItem("user_role", "guest");
    navigate("/mahasiswa/dashboard");
  };

  const masukGoogle = () => {
    if (!GOOGLE_AKTIF) {
      showWarning(
        "Login Google belum diaktifkan. Kredensial Google OAuth harus diisi pihak kampus di backend terlebih dahulu. Untuk sementara, silakan login manual atau sebagai Guest.",
        "Belum Dikonfigurasi",
      );
      return;
    }
    window.location.href = `${API_BASE}/auth/google/redirect?source=web`;
  };

  const masukSso = () => {
    if (!SSO_AKTIF) {
      showWarning(
        "SSO E-Portal belum diaktifkan. Kredensial SSO kampus (Client ID, Secret, dan App Module ID) harus diisi di backend terlebih dahulu. Untuk sementara, silakan login manual atau sebagai Guest.",
        "Belum Dikonfigurasi",
      );
      return;
    }
    window.location.href = EPORTAL_URL;
  };

  return (
    <>
      <NotificationPopup
        type={errorType}
        message={errorMsg}
        onClose={() => setErrorMsg(null)}
      />

      <div className="flex w-[420px] flex-col items-center rounded-[28px] bg-[#F8FAFA] px-8 py-6 shadow-2xl">
        <div className="mb-4 text-center">
          <img
            src="/u-academy-icon.svg"
            alt="Logo u-Cademy"
            className="mx-auto mb-1 h-12 w-12"
          />
          <h1 className="text-3xl font-black tracking-tight text-[#0E5C46]">
            u Academy
          </h1>
          <p className="mt-1 text-sm font-medium text-gray-500">
            Login Portal Pelajar
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} className="w-full">
          <Input
            label="Email atau Nomor Induk"
            name="identifier"
            placeholder="Masukkan Email atau Nomor Induk"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.identifier}
            error={formik.errors.identifier}
            touched={formik.touched.identifier}
            disabled={loading}
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Masukkan password Anda"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.password}
            error={formik.errors.password}
            touched={formik.touched.password}
            disabled={loading}
          />

          <div className="mt-2 text-right">
            <Link
              to="/forgot-password"
              className="text-[13px] font-bold text-[#1A7A5F] hover:underline"
            >
              Lupa kata sandi?
            </Link>
          </div>

          <div className="mt-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Memproses..." : "Masuk"}
            </Button>
          </div>

          <div className="my-4 flex items-center">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="px-3 text-xs font-bold uppercase text-gray-400">
              atau
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={masukSso}
          >
            Masuk via SSO E-Portal
          </Button>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" disabled={loading} onClick={masukGoogle}>
              <GoogleIcon />
              Google
            </Button>

            <Button type="button" variant="outline" disabled={loading} onClick={masukGuest}>
              Login as Guest
            </Button>
          </div>

          <div className="mt-4 text-center text-sm text-gray-500">
            <p>
              Belum punya akun?{" "}
              <Link to="/register" className="font-bold text-[#1A7A5F] hover:underline">
                Daftar
              </Link>
            </p>
          </div>
        </form>
      </div>
    </>
  );
}
