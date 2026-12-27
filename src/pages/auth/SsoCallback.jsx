import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { authService } from "../../services/authService";

/** Balikan dari E-Portal: ?token=...&role_id=...&appModule_id=... */
export default function SsoCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [pesan, setPesan] = useState("Memproses login E-Portal...");
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    const token = params.get("token");
    const roleId = params.get("role_id");
    const appModuleId = params.get("appModule_id");

    if (!token || !roleId || !appModuleId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPesan("Parameter login SSO tidak lengkap. Silakan login manual.");
      setGagal(true);
      return;
    }

    let active = true;
    authService
      .ssoLogin({ token, roleId, appModuleId })
      .then((user) => {
        if (!active) return;
        setPesan(`Berhasil masuk sebagai ${user.nama_lengkap || "Pelajar"}.`);
        const role = (user.role || "mahasiswa").toLowerCase();
        setTimeout(
          () => navigate(role === "mahasiswa" ? "/mahasiswa/dashboard" : "/mahasiswa/dashboard", { replace: true }),
          700,
        );
      })
      .catch((err) => {
        if (!active) return;
        setPesan(err.message || "Login SSO E-Portal gagal.");
        setGagal(true);
      });
    return () => {
      active = false;
    };
  }, [params, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-6 font-jakarta">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-[0_2px_12px_rgba(17,110,99,0.08)]">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
            gagal ? "bg-red-50 text-red-500" : "bg-[#E0F2F1] text-[#116E63]"
          }`}
        >
          {gagal ? <XCircle size={26} /> : <CheckCircle2 size={26} />}
        </div>
        <h1 className="mt-5 text-[20px] font-extrabold text-[#111827]">
          {gagal ? "Login E-Portal gagal" : "Login E-Portal"}
        </h1>
        <p className="mt-2 text-[13px] leading-6 text-[#6B7280]">{pesan}</p>
        <Link
          to="/login-pelajar"
          className="mt-6 inline-block rounded-lg bg-[#116E63] px-5 py-2.5 text-[13px] font-bold text-white"
        >
          Kembali ke login
        </Link>
      </div>
    </div>
  );
}
