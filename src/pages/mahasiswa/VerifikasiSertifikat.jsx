import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, QrCode, Search, X } from "lucide-react";
import jsQR from "jsqr";
import { useNavigate } from "react-router-dom";
import sertifikatService from "../../services/sertifikatService";
import { Loading, Panel, PrimaryButton } from "../../components/mahasiswa/MobileUI";

export default function VerifikasiSertifikat() {
  const navigate = useNavigate();
  const [nomor, setNomor] = useState("");
  const [hasil, setHasil] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanError, setScanError] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const kunciRef = useRef(false);

  const verifikasiKode = useCallback(async (kode) => {
    const nilai = String(kode || "").trim();
    if (!nilai) return;
    setNomor(nilai.toUpperCase());
    setLoading(true);
    setHasil(null);
    try {
      const res = await sertifikatService.verify(nilai);
      setHasil({ valid: true, data: res.data ?? res });
    } catch {
      setHasil({ valid: false });
    } finally {
      setLoading(false);
    }
  }, []);

  const cari = (event) => {
    event.preventDefault();
    verifikasiKode(nomor);
  };

  const tutupScanner = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    kunciRef.current = false;
    setScanOpen(false);
    setScanError(null);
  }, []);

  useEffect(() => () => tutupScanner(), [tutupScanner]);

  const bukaScanner = async () => {
    setScanOpen(true);
    setScanError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError("Browser tidak mendukung akses kamera. Silakan ketik nomor manual.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Pakai BarcodeDetector bawaan browser bila ada, otherwise jsQR.
      const detector = window.BarcodeDetector
        ? new window.BarcodeDetector({ formats: ["qr_code"] })
        : null;

      const bacaFrame = async (video) => {
        if (detector) {
          const hasilDeteksi = await detector.detect(video);
          return hasilDeteksi.length > 0 ? hasilDeteksi[0].rawValue : null;
        }
        const canvas = canvasRef.current;
        if (!canvas || !video.videoWidth || !video.videoHeight) return null;
        const lebar = Math.min(video.videoWidth, 640);
        const tinggi = Math.round((video.videoHeight / video.videoWidth) * lebar);
        if (canvas.width !== lebar || canvas.height !== tinggi) {
          canvas.width = lebar;
          canvas.height = tinggi;
        }
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(video, 0, 0, lebar, tinggi);
        const imageData = ctx.getImageData(0, 0, lebar, tinggi);
        const kode = jsQR(imageData.data, lebar, tinggi);
        return kode?.data || null;
      };

      const loop = async () => {
        const video = videoRef.current;
        if (video && video.readyState >= 2 && !kunciRef.current) {
          try {
            const kode = await bacaFrame(video);
            if (kode) {
              kunciRef.current = true;
              await verifikasiKode(kode);
              tutupScanner();
              return;
            }
          } catch {
            /* frame belum siap, coba lagi */
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      setScanError("Izin kamera ditolak atau kamera tidak tersedia. Silakan ketik nomor manual.");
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
              onClick={bukaScanner}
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

      {scanOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-semibold text-[#111827]">
                Arahkan kamera ke QR Code sertifikat
              </p>
              <button type="button" onClick={tutupScanner} aria-label="Batal" className="text-[#6B7280]">
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-4 aspect-square w-full overflow-hidden rounded-xl bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
              {!scanError && (
                <>
                  <span className="absolute left-4 top-4 h-8 w-8 rounded-tl-lg border-l-4 border-t-4 border-[#34D399]" />
                  <span className="absolute right-4 top-4 h-8 w-8 rounded-tr-lg border-r-4 border-t-4 border-[#34D399]" />
                  <span className="absolute bottom-4 left-4 h-8 w-8 rounded-bl-lg border-b-4 border-l-4 border-[#34D399]" />
                  <span className="absolute bottom-4 right-4 h-8 w-8 rounded-br-lg border-b-4 border-r-4 border-[#34D399]" />
                </>
              )}
              {scanError && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 px-6 text-center">
                  <p className="text-[12px] leading-5 text-white">{scanError}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={tutupScanner}
              className="mt-4 w-full rounded-lg bg-[#E5E7EB] py-2.5 text-[13px] font-semibold text-[#374151]"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
