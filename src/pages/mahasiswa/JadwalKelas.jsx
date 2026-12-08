import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock3, MapPin, UserRound } from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageIntro,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

export default function JadwalKelas() {
  const [jadwal, setJadwal] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setJadwal(await pesertaEkstraService.getJadwalKelas());
    } catch (err) {
      setError(err.response?.data?.message || "Jadwal kelas belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const grouped = jadwal.reduce((acc, item) => {
    const key = item.date || "-";
    (acc[key] ||= []).push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageIntro
        title="Jadwal Kelas"
        description="Seluruh pertemuan course yang kamu ikuti, diurutkan berdasarkan tanggal."
      />

      {loading && <LoadingState label="Memuat jadwal kelas..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && jadwal.length === 0 && (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title="Belum ada jadwal kelas"
            description="Jadwal pertemuan akan muncul setelah kamu terdaftar di sebuah course."
            action={
              <Link
                to="/mahasiswa/kursus"
                className="mt-5 inline-block rounded-lg bg-[#0E5C46] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-[#0A4736]"
              >
                Lihat Short Course
              </Link>
            }
          />
        </Card>
      )}

      {!loading && !error && jadwal.length > 0 && (
        <div className="space-y-5">
          {Object.entries(grouped).map(([tanggal, items]) => (
            <Card key={tanggal}>
              <div className="flex items-center gap-2 border-b border-gray-100 bg-[#F7FAF9] px-6 py-3.5">
                <CalendarDays size={15} className="text-[#167A61]" aria-hidden="true" />
                <h2 className="text-[13px] font-bold text-[#1E293B]">
                  {formatTanggal(tanggal)}
                </h2>
                <span className="text-xs text-[#64748B]">({items.length} pertemuan)</span>
              </div>
              <ul>
                {items.map((item, index) => (
                  <li
                    key={item.id || `${tanggal}-${index}`}
                    className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 px-6 py-5 last:border-b-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-bold text-[#1E293B]">
                          {item.title}
                        </h3>
                        <span className="rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-[11px] font-bold text-[#0E5C46]">
                          {item.method === "synchronous"
                            ? "Sinkron"
                            : item.method === "asynchronous"
                              ? "Asinkron"
                              : item.method || "-"}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#64748B]">{item.pertemuan}</p>
                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-[#64748B]">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={13} className="text-[#167A61]" aria-hidden="true" />
                          {item.time}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <UserRound size={13} className="text-[#167A61]" aria-hidden="true" />
                          {item.dosen}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} className="text-[#167A61]" aria-hidden="true" />
                          {item.course}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      {item.link_kelas_daring && (
                        <a
                          href={item.link_kelas_daring}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12px] font-bold text-[#167A61] hover:underline"
                        >
                          Join kelas daring
                        </a>
                      )}
                      {item.id_jadwal && (
                        <Link
                          to={`/mahasiswa/kursus/${item.id_jadwal}`}
                          className="text-[12px] font-bold text-[#167A61] hover:underline"
                        >
                          Detail course
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
