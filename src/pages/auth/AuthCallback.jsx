import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { authService } from "../../services/authService";

export default function AuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [pesan, setPesan] = useState("Memproses login Google...");
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    const token = params.get("token");
    const error = params.get("error");

    if (error) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPesan(error);
      setGagal(true);
      return;
    }
    if (!token) {
      setPesan("Data login Google tidak ditemukan.");
      setGagal(true);
      return;
    }

    let active = true;
    authService
      .googleLogin(token)
      .then((user) => {
        if (active) {
          setPesan(`Berhasil masuk sebagai ${user.nama_lengkap || "Pelajar"}.`);
          setTimeout(() => navigate("/mahasiswa/dashboard", { replace: true }), 700);
        }
      })
      .catch((err) => {
        if (active) {
          setPesan(err.message || "Login Google gagal.");
          setGagal(true);
        }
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
          {gagal ? "Login Google gagal" : "Login Google"}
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
