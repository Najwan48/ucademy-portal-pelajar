import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageIntro,
  PrimaryButton,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

export default function Notifikasi() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await pesertaEkstraService.getNotifikasi();
      setItems(data.items);
    } catch (err) {
      setError(err.response?.data?.message || "Notifikasi belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const tandaiDibaca = async (id) => {
    setBusy(true);
    try {
      await pesertaEkstraService.markNotifikasiRead(id);
      setItems((prev) => prev.filter((item) => item.id_notifikasi !== id));
    } finally {
      setBusy(false);
    }
  };

  const bukaNotifikasi = async (item) => {
    await tandaiDibaca(item.id_notifikasi);
    if (item.tipe === "forum" && item.id_referensi) {
      navigate(`/mahasiswa/forum/${item.id_referensi}`);
    } else if (item.tipe === "sertifikat") {
      navigate("/mahasiswa/sertifikat");
    }
  };

  const tandaiSemua = async () => {
    setBusy(true);
    try {
      await Promise.all(
        items.map((item) =>
          pesertaEkstraService.markNotifikasiRead(item.id_notifikasi),
        ),
      );
      setItems([]);
    } catch {
      await load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageIntro
        title="Notifikasi"
        description="Pesan dan pengingat yang belum kamu baca."
        action={
          items.length > 0 && (
            <PrimaryButton onClick={tandaiSemua} disabled={busy}>
              <CheckCheck size={15} aria-hidden="true" />
              Tandai semua dibaca
            </PrimaryButton>
          )
        }
      />

      {loading && <LoadingState label="Memuat notifikasi..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <Card>
          <EmptyState
            icon={Bell}
            title="Tidak ada notifikasi baru"
            description="Pengingat dari pengajar akan muncul di sini."
          />
        </Card>
      )}

      {!loading && !error && items.length > 0 && (
        <Card>
          <ul>
            {items.map((item) => (
              <li
                key={item.id_notifikasi}
                className="flex gap-4 border-b border-gray-100 px-6 py-5 last:border-b-0"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2EE] text-[#167A61]">
                  <Bell size={16} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[14px] font-bold text-[#1E293B]">
                      {item.judul || "Notifikasi"}
                    </p>
                    <span className="text-[11px] text-[#94A3B8]">
                      {formatTanggal(item.created_at, true)}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
                    {item.pesan || item.isi || "-"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4">
                    {(item.tipe === "forum" || item.tipe === "sertifikat") && (
                      <button
                        type="button"
                        onClick={() => bukaNotifikasi(item)}
                        disabled={busy}
                        className="text-[12px] font-bold text-[#167A61] hover:underline disabled:opacity-50"
                      >
                        Lihat detail
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => tandaiDibaca(item.id_notifikasi)}
                      disabled={busy}
                      className="text-[12px] font-bold text-[#64748B] hover:underline disabled:opacity-50"
                    >
                      Tandai dibaca
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
