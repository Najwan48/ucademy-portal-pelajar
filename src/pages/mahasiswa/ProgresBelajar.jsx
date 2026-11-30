import { Link } from "react-router-dom";
import { BookOpen, TrendingUp } from "lucide-react";
import { usePesertaProgres } from "../../hooks/usePesertaProgres";

function pct(cur, total) {
  if (!total) return 0;
  return Math.round((cur / total) * 100);
}

function Ring({ value }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#E2E8F0" strokeWidth="6" />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke="#167A61"
        strokeWidth="6"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
      <text
        x="36"
        y="40"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="#1E293B"
      >
        {value}%
      </text>
    </svg>
  );
}

function HurufBadge({ huruf }) {
  const color =
    huruf === "A"
      ? "bg-[#D1FAE5] text-[#065F46]"
      : huruf === "B"
      ? "bg-[#DBEAFE] text-[#1E40AF]"
      : huruf === "C"
      ? "bg-[#FEF9C3] text-[#854D0E]"
      : "bg-[#FEE2E2] text-[#991B1B]";
  return (
    <span
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${color}`}
    >
      {huruf ?? "-"}
    </span>
  );
}

export default function ProgresBelajar() {
  const { progres, nilai, loading, error } = usePesertaProgres();

  const nilaiMap = nilai.reduce((acc, n) => {
    acc[n.id] = n;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">Progres Belajar</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">
          Pantau kehadiran dan nilai akhir untuk setiap course yang kamu ikuti.
        </p>
      </div>

      {loading && (
        <p className="text-sm text-[#64748B]">Memuat progres belajar...</p>
      )}

      {error && (
        <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-[#1E293B]">Gagal memuat progres</p>
          <p className="mt-1 text-[13px] text-[#64748B]">{error}</p>
        </div>
      )}

      {!loading && !error && progres.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm">
          <TrendingUp size={36} className="mx-auto text-[#CBD5E1]" aria-hidden="true" />
          <p className="mt-4 text-sm font-bold text-[#1E293B]">Belum ada progres</p>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Daftar ke course terlebih dahulu untuk memulai pembelajaran.
          </p>
          <Link
            to="/mahasiswa/kursus"
            className="mt-5 inline-block rounded-xl bg-[#0E5C46] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-[#167A61]"
          >
            Lihat Short Course
          </Link>
        </div>
      )}

      {!loading && !error && progres.length > 0 && (
        <div className="space-y-4">
          {progres.map((item) => {
            const absensiPct = pct(item.absensi_current, item.absensi_total);
            const nilaiItem = nilaiMap[item.id];

            return (
              <section
                key={item.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="border-b border-gray-100 px-7 py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-[#1E293B]">{item.title}</h2>
                      <p className="mt-0.5 text-[13px] text-[#64748B]">
                        {item.classInfo} · {item.dosen}
                      </p>
                    </div>
                    <Link
                      to={`/mahasiswa/kursus/${item.id}`}
                      className="shrink-0 text-[13px] font-bold text-[#167A61] hover:underline"
                    >
                      Detail
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  {/* Absensi */}
                  <div className="flex items-center gap-5 px-7 py-6">
                    <Ring value={absensiPct} />
                    <div>
                      <p className="text-xs text-[#64748B]">Kehadiran</p>
                      <p className="mt-1 text-xl font-bold text-[#1E293B]">
                        {item.absensi_current}
                        <span className="text-sm font-normal text-[#64748B]">
                          /{item.absensi_total} sesi
                        </span>
                      </p>
                      <div className="mt-2 h-1.5 w-32 overflow-hidden rounded-full bg-[#E2E8F0]">
                        <div
                          className="h-full rounded-full bg-[#167A61]"
                          style={{ width: `${absensiPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Nilai */}
                  <div className="flex items-center gap-5 px-7 py-6">
                    <HurufBadge huruf={nilaiItem?.huruf} />
                    <div>
                      <p className="text-xs text-[#64748B]">Nilai akhir</p>
                      <p className="mt-1 text-xl font-bold text-[#1E293B]">
                        {nilaiItem ? Number(nilaiItem.nilai).toFixed(1) : "-"}
                        <span className="ml-1.5 text-sm font-normal text-[#64748B]">/ 100</span>
                      </p>
                      {nilaiItem?.needsEval && (
                        <p className="mt-1 text-[12px] font-bold text-amber-600">
                          Evaluasi belum selesai
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
