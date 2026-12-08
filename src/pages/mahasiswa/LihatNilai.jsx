import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { pesertaProgresService } from "../../services/pesertaProgresService";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageIntro,
} from "../../components/mahasiswa/PageUI";

function HurufBadge({ huruf }) {
  const warna =
    huruf === "A"
      ? "bg-[#D1FAE5] text-[#065F46]"
      : huruf === "B"
        ? "bg-[#DBEAFE] text-[#1E40AF]"
        : huruf === "C"
          ? "bg-[#FEF9C3] text-[#854D0E]"
          : "bg-[#FEE2E2] text-[#991B1B]";
  return (
    <span
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold ${warna}`}
    >
      {huruf ?? "-"}
    </span>
  );
}

export default function LihatNilai() {
  const [nilai, setNilai] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setNilai(await pesertaProgresService.getNilai());
    } catch {
      setError("Daftar nilai belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const terlihat = nilai.filter((item) => !item.needsEval && item.nilai != null);
  const rataRata = terlihat.length
    ? terlihat.reduce((sum, item) => sum + Number(item.nilai), 0) / terlihat.length
    : 0;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Lihat Nilai"
        description="Nilai akhir setiap course yang kamu ikuti di portal u Academy."
      />

      {!loading && !error && nilai.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="px-6 py-5">
            <p className="text-[12px] text-[#64748B]">Jumlah nilai</p>
            <p className="mt-1 text-2xl font-bold text-[#1E293B]">
              {terlihat.length}
            </p>
          </Card>
          <Card className="px-6 py-5">
            <p className="text-[12px] text-[#64748B]">Rata-rata nilai</p>
            <p className="mt-1 text-2xl font-bold text-[#1E293B]">
              {rataRata.toFixed(2)}
            </p>
          </Card>
        </div>
      )}

      {loading && <LoadingState label="Memuat nilai..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && nilai.length === 0 && (
        <Card>
          <EmptyState
            icon={GraduationCap}
            title="Belum ada nilai"
            description="Nilai akan muncul setelah kamu mengikuti course dan pengajar menilai results kamu."
          />
        </Card>
      )}

      {!loading && !error && nilai.length > 0 && (
        <Card>
          <div className="hidden grid-cols-[1fr_120px_80px] gap-4 border-b border-gray-100 bg-[#F7FAF9] px-6 py-3 text-[11px] font-bold uppercase tracking-wide text-[#64748B] sm:grid">
            <span>Course</span>
            <span>Nilai</span>
            <span>Huruf</span>
          </div>
          <ul>
            {nilai.map((item, index) => (
              <li
                key={item.id}
                className={`grid gap-4 border-b border-gray-100 px-6 py-5 last:border-b-0 sm:grid-cols-[1fr_120px_80px] sm:items-center ${
                  index % 2 === 1 ? "bg-[#FCFDFD]" : "bg-white"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#1E293B]">
                    {item.course}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#64748B]">
                    {item.lecturer}
                  </p>
                  {item.needsEval && (
                    <Link
                      to={`/mahasiswa/evaluasi/${item.id}`}
                      className="mt-2 inline-block text-[12px] font-bold text-amber-600 hover:underline"
                    >
                      Isi evaluasi untuk melihat nilai
                    </Link>
                  )}
                </div>
                <p className="text-[14px] font-bold text-[#1E293B]">
                  {item.needsEval ? "-" : Number(item.nilai ?? 0).toFixed(2)}
                </p>
                {item.needsEval ? (
                  <span className="text-[12px] text-[#94A3B8]">-</span>
                ) : (
                  <HurufBadge huruf={item.huruf} />
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
