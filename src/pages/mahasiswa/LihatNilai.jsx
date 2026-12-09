import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { pesertaProgresService } from "../../services/pesertaProgresService";
import { EmptyPanel, Loading, Panel } from "../../components/mahasiswa/MobileUI";

export default function LihatNilai() {
  const [nilai, setNilai] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    pesertaProgresService
      .getNilai()
      .then((data) => active && setNilai(data))
      .catch(() => active && setNilai([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const terlihat = nilai.filter((item) => !item.needsEval);
  const rataRata = terlihat.length
    ? terlihat.reduce((sum, item) => sum + Number(item.nilai || 0), 0) / terlihat.length
    : 0;

  return (
    <div className="space-y-5">
      {nilai.length > 0 && (
        <div className="flex overflow-hidden rounded-lg text-[14px] font-semibold text-white">
          <div className="flex-1 bg-[#116E63] px-4 py-3 text-center">
            Jumlah Nilai : {terlihat.length}
          </div>
          <div className="flex-1 bg-[#F59E0B] px-4 py-3 text-center">
            Rata-rata Nilai : {rataRata.toFixed(2)}
          </div>
        </div>
      )}

      {loading && <Loading label="Memuat data..." />}
      {!loading && nilai.length === 0 && (
        <EmptyPanel title="Belum ada data nilai." />
      )}

      {!loading && nilai.length > 0 && (
        <Panel className="overflow-hidden p-0">
          <div className="grid grid-cols-[2.5fr_1fr_0.8fr] border-b border-[#E5E7EB] bg-white px-4 py-3 text-[14px] font-medium text-[#374151]">
            <span>Kursus</span>
            <span className="text-center">Nilai</span>
            <span className="text-center">Huruf</span>
          </div>
          {nilai.map((item, index) => (
            <div
              key={item.id}
              className={`grid grid-cols-[2.5fr_1fr_0.8fr] items-center px-4 py-4 text-[14px] ${
                index % 2 === 1 ? "bg-[#EAF4F4]" : "bg-white"
              }`}
            >
              <div className="min-w-0 pr-3">
                <p className="text-[#374151]">{item.course}</p>
                {item.needsEval && (
                  <Link
                    to={`/mahasiswa/evaluasi/${item.id}`}
                    className="mt-1 block text-[12px] text-[#EF4444]"
                  >
                    Silahkan isi evaluasi untuk melihat nilai
                  </Link>
                )}
              </div>
              <span className="text-center font-medium text-[#111827]">
                {item.needsEval ? "-" : Number(item.nilai || 0).toFixed(2)}
              </span>
              <span className="text-center font-medium text-[#111827]">
                {item.needsEval ? "-" : item.huruf}
              </span>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}
