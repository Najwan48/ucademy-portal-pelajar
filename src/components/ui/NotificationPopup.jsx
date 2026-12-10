import {
  AlertTriangle,
  Check,
  CheckCircle,
  HelpCircle,
  X,
  XCircle,
} from "lucide-react";

const VARIANTS = {
  success: {
    icon: CheckCircle,
    iconClass: "text-[#10b981]",
    iconBgClass: "bg-[#d1fae5]",
    buttonClass:
      "text-[#059669] hover:bg-[#ecfdf5] border-[#ecfdf5]",
    btnLabel: "Mengerti",
    defaultTitle: "Berhasil",
  },
  error: {
    icon: XCircle,
    iconClass: "text-[#ef4444]",
    iconBgClass: "bg-[#fee2e2]",
    buttonClass: "text-[#ef4444] hover:bg-[#fef2f2] border-[#fef2f2]",
    btnLabel: "Tutup",
    defaultTitle: "Terjadi Kesalahan",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-[#f59e0b]",
    iconBgClass: "bg-[#fef3c7]",
    buttonClass: "text-[#d97706] hover:bg-[#fffbeb] border-[#fffbeb]",
    btnLabel: "Tutup",
    defaultTitle: "Peringatan",
  },
  confirm: {
    icon: HelpCircle,
    iconClass: "text-[#3b82f6]",
    iconBgClass: "bg-[#dbeafe]",
    buttonClass: "text-[#3b82f6] hover:bg-[#eff6ff] border-[#eff6ff]",
    btnLabel: "Ya",
    defaultTitle: "Konfirmasi",
  },
};

export default function NotificationPopup({
  message,
  title,
  type = "error",
  onClose,
  onConfirm,
}) {
  if (!message) return null;

  const v = VARIANTS[type] || VARIANTS.error;
  const Icon = v.icon;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-[360px] overflow-hidden rounded-[20px] bg-white shadow-xl">
        <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
          <div
            className={`mb-4 flex h-[60px] w-[60px] items-center justify-center rounded-full ${v.iconBgClass}`}
          >
            <Icon className={v.iconClass} size={28} aria-hidden="true" />
          </div>
          <h3 className="mb-1.5 text-[15px] font-semibold text-[#111827]">
            {title || v.defaultTitle}
          </h3>
          <p className="whitespace-pre-line text-[13px] leading-5 text-[#6b7280]">
            {message}
          </p>
        </div>

        <div className="flex border-t border-[#f3f4f6]">
          {type === "confirm" ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border-r border-[#f3f4f6] py-3.5 text-[13px] font-medium text-[#6b7280] transition hover:bg-[#f9fafb]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirm?.();
                  onClose?.();
                }}
                className={`flex-1 py-3.5 text-[13px] font-bold transition hover:bg-[#f9fafb] ${v.buttonClass}`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} aria-hidden="true" />
                  {v.btnLabel}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className={`flex w-full items-center justify-center gap-1.5 py-3.5 text-[13px] font-medium transition hover:bg-[#f9fafb] ${v.buttonClass}`}
            >
              <X size={15} aria-hidden="true" />
              {v.btnLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
