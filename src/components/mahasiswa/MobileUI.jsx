import { Inbox } from "lucide-react";

/** Kartu putih bergaya aplikasi mobile. */
export function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-[20px] bg-white p-5 shadow-[0_2px_12px_rgba(17,110,99,0.08)] ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ children, action }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-[15px] font-extrabold text-[#1F2D2B]">{children}</h2>
      {action}
    </div>
  );
}

export function Chip({ children, tone = "primary" }) {
  const tones = {
    primary: "bg-[#E3F3EF] text-[#116E63]",
    amber: "bg-[#FFF4DC] text-[#A16207]",
    danger: "bg-[#FEE9E7] text-[#B42318]",
    muted: "bg-[#EEF2F1] text-[#6B7C79]",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-extrabold ${tones[tone] || tones.primary}`}
    >
      {children}
    </span>
  );
}

export function PrimaryButton({ className = "", type = "button", ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#116E63] px-5 py-3 text-[13px] font-extrabold text-white shadow-[0_4px_12px_rgba(17,110,99,0.25)] transition hover:bg-[#0C544B] disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export function EmptyPanel({ icon: Icon = Inbox, title, description, action }) {
  return (
    <Panel className="flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F3EF] text-[#116E63]">
        <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <p className="text-[14px] font-extrabold text-[#1F2D2B]">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-[320px] text-[12px] leading-relaxed text-[#6B7C79]">
          {description}
        </p>
      )}
      {action}
    </Panel>
  );
}

export function Loading({ label = "Memuat..." }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3 py-2">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="h-24 animate-pulse rounded-[20px] bg-[#E8EFED]" />
      <div aria-hidden="true" className="h-24 animate-pulse rounded-[20px] bg-[#E8EFED]" />
      <div aria-hidden="true" className="h-24 animate-pulse rounded-[20px] bg-[#E8EFED]" />
    </div>
  );
}

export function ProgressBar({ value, label }) {
  const aman = Math.min(Math.max(Number(value) || 0, 0), 100);
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex justify-between text-[11px] font-bold text-[#6B7C79]">
          <span>{label}</span>
          <span>{aman}%</span>
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-[#E8EFED]">
        <div
          className="h-full rounded-full bg-[#238A7E]"
          style={{ width: `${aman}%` }}
        />
      </div>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function formatTanggal(value, withTime = false) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const tanggal = date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (!withTime) return tanggal;
  const jam = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${tanggal} · ${jam}`;
}
