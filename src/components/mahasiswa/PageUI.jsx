import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";

/** Judul halaman yang konsisten di seluruh portal Pelajar. */
export function PageIntro({ title, description, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">{title}</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#64748B]">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

/** Kartu permukaan putih untuk konten halaman. */
export function Card({ children, className = "" }) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}

/** Kondisi kosong: arahkan pengguna ke langkah berikutnya. */
export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF2EE] text-[#167A61]">
        <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <p className="text-sm font-bold text-[#1E293B]">{title}</p>
      {description && (
        <p className="mt-1 max-w-[340px] text-[13px] leading-relaxed text-[#64748B]">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Card className="p-7">
      <div className="flex gap-3">
        <AlertCircle
          className="mt-0.5 shrink-0 text-red-500"
          size={20}
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-bold text-[#1E293B]">
            Data belum dapat dimuat
          </p>
          <p className="mt-1 text-[13px] text-[#64748B]">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded-lg bg-[#0E5C46] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-[#0A4736] focus:outline-none focus:ring-2 focus:ring-[#167A61] focus:ring-offset-2"
            >
              Coba lagi
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}

export function LoadingState({ label = "Memuat data..." }) {
  return (
    <p className="flex items-center gap-2 text-sm text-[#64748B]">
      <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
      {label}
    </p>
  );
}

/** Tombol utama portal Pelajar. */
export function PrimaryButton({ type = "button", className = "", ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#0E5C46] px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#0A4736] focus:outline-none focus:ring-2 focus:ring-[#167A61] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

/** Tanggal pendek yang enak dibaca, fallback aman untuk data kosong. */
// eslint-disable-next-line react-refresh/only-export-components
export function formatTanggal(value, withTime = false) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const text = date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (!withTime) return text;
  const time = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${text} · ${time}`;
}
