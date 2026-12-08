import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Search, ShieldCheck, XCircle } from "lucide-react";
import sertifikatService from "../../services/sertifikatService";
import {
  Card,
  EmptyState,
  PageIntro,
  PrimaryButton,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

export default function VerifikasiSertifikat() {
  const [nomor, setNomor] = useState("");
  const [hasil, setHasil] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cari = async (event) => {
    event.preventDefault();
    const kode = nomor.trim();
    if (!kode) return;
    setLoading(true);
    setError(null);
    setHasil(null);
    try {
      setHasil(await sertifikatService.verify(kode));
    } catch {
      setError("Sertifikat tidak ditemukan. Periksa kembali nomor seri yang kamu masukkan.");
    } finally {
      setLoading(false);
    }
  };

  const payload = hasil?.data ?? hasil;
  const valid = Boolean(payload && (payload.nomor_sertifikat || hasil?.valid));
  const peserta = payload?.peserta?.mahasiswa;
  const jadwal = payload?.peserta?.jadwal;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Verifikasi Sertifikat"
        description="Cek keaslian sertifikat u Academy menggunakan nomor seri yang tertera di sertifikat."
        action={
          <Link
            to="/mahasiswa/sertifikat"
            className="text-[12px] font-bold text-[#167A61] hover:underline"
          >
            Sertifikat saya
          </Link>
        }
      />

      <Card className="p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#0E5C46]">
            <ShieldCheck size={19} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[15px] font-bold text-[#1E293B]">
              Cek keaslian sertifikat
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
              Masukkan nomor sertifikat lengkap, misalnya{" "}
              <span className="font-bold text-[#475569]">SERT/UMUM/2026/06/0001</span>.
            </p>
          </div>
        </div>

        <form onSubmit={cari} className="mt-5 flex flex-wrap gap-3">
          <input
            type="text"
            value={nomor}
            onChange={(event) => setNomor(event.target.value)}
            placeholder="Nomor sertifikat"
            aria-label="Nomor sertifikat"
            className="min-w-[240px] flex-1 rounded-lg border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
          />
          <PrimaryButton type="submit" disabled={loading || !nomor.trim()}>
            <Search size={15} aria-hidden="true" />
            Cari sertifikat
          </PrimaryButton>
        </form>
      </Card>

      {loading && <p className="text-sm text-[#64748B]">Memverifikasi...</p>}

      {error && (
        <Card>
          <EmptyState
            icon={XCircle}
            title="Sertifikat tidak ditemukan"
            description={error}
          />
        </Card>
      )}

      {!loading && valid && (
        <Card className="border-[#A7C9BC]">
          <div className="flex items-center gap-3 border-b border-gray-100 bg-[#EAF2EE] px-6 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0E5C46] text-white">
              <ShieldCheck size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#0E5C46]">
                Sertifikat valid
              </p>
              <p className="text-[12px] text-[#475569]">
                Data ini sesuai dengan catatan resmi u Academy.
              </p>
            </div>
          </div>

          <dl className="grid gap-5 px-6 py-6 sm:grid-cols-2">
            {[
              ["Nama peserta", peserta?.nama_lengkap || payload.nama_peserta],
              ["Course", jadwal?.mata_kuliah?.nama_mk || payload.nama_mk || payload.course],
              ["Tanggal terbit", formatTanggal(payload.tanggal_terbit)],
              ["Nomor seri", payload.nomor_sertifikat],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[12px] text-[#64748B]">{label}</dt>
                <dd className="mt-1 text-[14px] font-bold text-[#1E293B]">
                  {value || "-"}
                </dd>
              </div>
            ))}
          </dl>

          {Array.isArray(payload.sertifikats) && payload.sertifikats.length > 0 && (
            <div className="border-t border-gray-100 px-6 py-4">
              <p className="mb-3 text-[12px] font-bold text-[#475569]">
                Sertifikat terkait
              </p>
              <ul className="space-y-2">
                {payload.sertifikats.map((item) => (
                  <li
                    key={item.id_sertifikat}
                    className="flex items-center justify-between gap-3 text-[12px]"
                  >
                    <span className="text-[#475569]">
                      {item.nomor_sertifikat}
                    </span>
                    {item.file_url && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await sertifikatService.download(item.id_sertifikat);
                            if (res.data?.url) window.open(res.data.url, "_blank", "noreferrer");
                          } catch {
                            /* file belum tersedia */
                          }
                        }}
                        className="inline-flex items-center gap-1 font-bold text-[#167A61] hover:underline"
                      >
                        <Download size={13} aria-hidden="true" /> Unduh
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
