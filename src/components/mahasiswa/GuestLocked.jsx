import { Link } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { Panel } from "./MobileUI";

export default function GuestLocked() {
  return (
    <Panel className="mx-auto flex max-w-xl flex-col items-center px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F2F1] text-[#116E63]">
        <LockKeyhole size={28} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <h2 className="mt-5 whitespace-pre-line text-[18px] font-extrabold text-[#111827]">
        {"Silahkan daftar untuk\nmengakses fitur"}
      </h2>
      <p className="mt-2 max-w-sm text-[13px] leading-6 text-[#6B7280]">
        Sebagai guest kamu hanya bisa melihat daftar kursus dan memverifikasi
        sertifikat. Daftar atau masuk untuk membuka seluruh fitur portal.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/register"
          className="rounded-lg bg-[#116E63] px-6 py-3 text-[13px] font-bold text-white"
        >
          Daftar
        </Link>
        <Link
          to="/login-pelajar"
          className="rounded-lg border border-[#E0E0E0] px-6 py-3 text-[13px] font-bold text-[#374151]"
        >
          Masuk
        </Link>
      </div>
    </Panel>
  );
}
