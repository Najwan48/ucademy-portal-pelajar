import { useState } from "react";
import { ChevronLeft, QrCode, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import sertifikatService from "../../services/sertifikatService";
import { Loading, Panel, PrimaryButton } from "../../components/mahasiswa/MobileUI";

export default function VerifikasiSertifikat() {
  const navigate = useNavigate();
  const [nomor, setNomor] = useState("");
  const [hasil, setHasil] = useState(null);
  const [loading, setLoading] = useState(false);

  const cari = async (event) => {
    event.preventDefault();
    if (!nomor.trim()) return;
    setLoading(true);
    setHasil(null);
    try {
      const res = await sertifikatService.verify(nomor.trim());
      setHasil({ valid: true, data: res.data ?? res });
    } catch {
      setHasil({ valid: false });
    } finally {
      setLoading(false);
    }
  };

  const data = hasil?.data;
  const peserta = data?.peserta;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigate(-1)} aria-label="Kembali">
          <ChevronLeft size={20} className="text-[#111827]" />
        </button>
        <h1 className="text-[16px] font-bold text-[#111827]">Verifikasi Sertifikat</h1>
      </div>

      <div>
        <h2 className="text-[22px] font-extrabold tracking-[-0.3px] text-[#111827]">
          Cek Keaslian Sertifikat
        </h2>
        <p className="mt-2 text-[14px] leading-[22px] text-[#6B7280]">
          Masukkan nomor seri sertifikat atau scan QR code yang tertera di
          sertifikat untuk memverifikasi keasliannya di sistem kami.
        </p>
      </div>

      <Panel className="border border-[#F3F4F6]">
        <form onSubmit={cari}>
          <label className="text-[13px] font-semibold text-[#374151]" htmlFor="nomor">
            Nomor Sertifikat
          </label>
          <input
            id="nomor"
            value={nomor}
            onChange={(event) => setNomor(event.target.value.toUpperCase())}
            placeholder="Contoh: SERT/UMUM/2026/06/0001"
            className="mt-2 h-[52px] w-full rounded-lg border border-[#D1D5DB] bg-[#F9FAFB] px-3 tracking-[0.5px] uppercase outline-none placeholder:normal-case placeholder:text-[#9CA3AF] focus:border-[#116E63]"
          />
          <div className="mt-4 space-y-3">
            <PrimaryButton type="submit" className="h-[52px] w-full" disabled={loading || !nomor.trim()}>
              <Search size={16} aria-hidden="true" />
              Cari Sertifikat
            </PrimaryButton>
            <button
              type="button"
              onClick={() => setNomor(nomor.trim() || "SERT/UMUM/2026/12/0001")}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-lg border border-[#D1FAE5] bg-[#F0FDF4] text-[15px] font-bold text-[#116E63]"
            >
              <QrCode size={17} aria-hidden="true" />
              Atau Scan QR Code
            </button>
          </div>
        </form>
      </Panel>

      {loading && <Loading label="Memverifikasi..." />}

      {hasil?.valid && (
        <Panel className="border border-[#34D399] bg-[#ECFDF5]">
          <div className="border-b border-[#A7F3D0] pb-3">
            <p className="text-[18px] font-extrabold text-[#065F46]">Sertifikat Valid</p>
          </div>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              ["Nama Peserta", peserta?.mahasiswa?.nama_lengkap],
              ["Kursus", peserta?.jadwal?.mata_kuliah?.nama_mk],
              ["Tanggal Terbit", data?.tanggal_terbit],
              ["Nomor Seri", data?.nomor_sertifikat],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[12px] text-[#065F46]/80">{label}</dt>
                <dd className="mt-1 text-[15px] font-bold text-[#064E3B]">{value || "-"}</dd>
              </div>
            ))}
          </dl>
          {Array.isArray(data?.sertifikats) && data.sertifikats.length > 0 && (
            <div className="mt-5 border-t border-[#A7F3D0] pt-4">
              <p className="text-[15px] font-bold text-[#374151]">
                Daftar Sertifikat Terkait
              </p>
              <div className="mt-3 space-y-2">
                {data.sertifikats.map((item) => (
                  <div
                    key={item.id_sertifikat}
                    className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2"
                  >
                    <span className="text-[14px] font-bold text-[#111827]">
                      Sertifikat {item.tipe_sertifikat || "Pelatihan"}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await sertifikatService.download(item.id_sertifikat);
                          if (res.data?.url) window.open(res.data.url, "_blank", "noreferrer");
                        } catch {
                          /*abaikan*/
                        }
                      }}
                      className="rounded-md border border-[#D1FAE5] bg-[#F0FDF4] px-3 py-1.5 text-[13px] font-semibold text-[#116E63]"
                    >
                      Unduh
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Panel>
      )}

      {hasil && !hasil.valid && (
        <Panel className="border border-[#F87171] bg-[#FEF2F2]">
          <div className="border-b border-[#FECACA] pb-3">
            <p className="text-[18px] font-extrabold text-[#991B1B]">
              Sertifikat Tidak Ditemukan
            </p>
          </div>
          <p className="mt-3 text-[14px] leading-5 text-[#7F1D1D]">
            {`Kami tidak dapat menemukan sertifikat dengan nomor seri "${nomor}". Pastikan nomor atau kode QR yang Anda masukkan sudah benar.`}
          </p>
        </Panel>
      )}
    </div>
  );
}
