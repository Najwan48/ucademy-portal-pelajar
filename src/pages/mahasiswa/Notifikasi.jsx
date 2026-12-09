import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, MessageSquare } from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import { EmptyPanel, Loading } from "../../components/mahasiswa/MobileUI";

export default function Notifikasi() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    pesertaEkstraService
      .getNotifikasi()
      .then((data) => active && setItems(data.items))
      .catch(() => active && setItems([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const buka = async (item) => {
    try {
      await pesertaEkstraService.markNotifikasiRead(item.id_notifikasi);
    } catch {
      /* abaikan */
    }
    setItems((prev) => prev.filter((x) => x.id_notifikasi !== item.id_notifikasi));
    if (item.tipe === "forum" && item.id_referensi) {
      navigate(`/mahasiswa/forum/${item.id_referensi}`);
    } else if (item.tipe === "sertifikat") {
      navigate("/mahasiswa/sertifikat");
    }
  };

  const tanggal = (value) =>
    value
      ? new Date(value).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";

  return (
    <div className="space-y-3">
      {loading && <Loading label="Memuat data..." />}
      {!loading && items.length === 0 && (
        <EmptyPanel title="Belum ada notifikasi." />
      )}
      {!loading && (
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <button
            key={item.id_notifikasi}
            type="button"
            onClick={() => buka(item)}
            className="flex w-full gap-3 rounded-xl bg-white p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#D1E5E3] text-[#116E63]">
              {item.tipe === "forum" ? (
                <MessageSquare size={20} aria-hidden="true" />
              ) : (
                <ShieldCheck size={20} aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-start justify-between gap-2">
                <span className="text-[14px] font-bold text-[#111827]">
                  {item.judul}
                </span>
                <span className="shrink-0 text-[12px] text-[#9CA3AF]">
                  {tanggal(item.created_at)}
                </span>
              </span>
              <span className="mt-1 block text-[13px] leading-5 text-[#4B5563]">
                {item.pesan}
              </span>
            </span>
          </button>
        ))}
      </div>
      )}
    </div>
  );
}
