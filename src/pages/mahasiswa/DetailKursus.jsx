import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Clock3, Download, X } from "lucide-react";
import { usePesertaKursusDetail } from "../../hooks/usePesertaKursusDetail";
import { usePesertaMateri } from "../../hooks/usePesertaMateri";
import tugasService from "../../services/tugasService";
import pesertaKelasService from "../../services/pesertaKelasService";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import { useNotification } from "../../context/NotificationContext";
import { Chip, Loading, Panel } from "../../components/mahasiswa/MobileUI";

const bulan = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const hariNama = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function tanggalPanjang(value, jamMulai, jamAkhir) {
  if (!value) return "-";
  const d = new Date(value);
  const jam = (t) => (t || "").slice(0, 5);
  return `${hariNama[d.getDay()]}, ${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}   ${jam(jamMulai)} - ${jam(jamAkhir)}`;
}

export default function DetailKursus() {
  const { idJadwal } = useParams();
  const navigate = useNavigate();
  const { detail, sesi, sudahTerdaftar, loading, error } = usePesertaKursusDetail(idJadwal);
  const { materi } = usePesertaMateri(sudahTerdaftar ? idJadwal : null);
  const [tugas, setTugas] = useState([]);
  const [tab, setTab] = useState("pertemuan");
  const [modalToken, setModalToken] = useState(false);
  const [token, setToken] = useState("");
  const [proses, setProses] = useState(false);
  const { showError, showSuccess, showWarning } = useNotification();
  const [sesiTerkunci, setSesiTerkunci] = useState(null);

  useEffect(() => {
    if (!sudahTerdaftar) return;
    let active = true;
    tugasService.getByJadwal(idJadwal)
      .then((data) => active && setTugas(data))
      .catch(() => active && setTugas([]));
    return () => {
      active = false;
    };
  }, [idJadwal, sudahTerdaftar]);

  const gabung = async () => {
    if (!token.trim()) {
      showWarning("Silakan masukkan token terlebih dahulu.");
      return;
    }
    setProses(true);
    try {
      await pesertaKelasService.enroll(idJadwal, token.trim());
      setModalToken(false);
      showSuccess("Anda berhasil bergabung ke kelas ini.");
      setTimeout(() => navigate(0), 800);
    } catch (err) {
      showError(err.response?.data?.message || "Token tidak valid atau sudah terdaftar.");
    } finally {
      setProses(false);
    }
  };

  if (loading) return <Loading label="Memuat pertemuan..." />;
  if (error || !detail) {
    return (
      <Panel>
        <p className="text-[13px] text-[#6B7280]">
          {error || "Detail kursus belum dapat dimuat."}
        </p>
      </Panel>
    );
  }

  const kursus = detail.mata_kuliah || detail.mataKuliah || detail;
  const dosen = detail.dosen?.nama_lengkap || "Yulianto M.Kom";
  const deskripsi = kursus.deskripsi || "Tidak ada deskripsi tersedia.";

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl">
        <img
          src="/mobile-assets/dosen.jpg"
          alt=""
          className="h-[250px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#116E63]/70 to-[#116E63]" />
        <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-[#116E63]/75 p-4">
          <p className="text-[18px] font-bold text-white">
            {kursus.nama_mk || "Pemrograman Web + Praktikum"}
          </p>
          <p className="mt-1 text-[13px] text-white/90">{dosen}</p>
        </div>
      </div>

      <div className="-mt-4 rounded-t-[32px] bg-[#F9FAFB] px-5 pt-7">
        <h1 className="text-[18px] font-bold text-[#111827]">
          {kursus.nama_mk || "Pemrograman Web + Praktikum"}
        </h1>
        <p className="mt-1 text-[14px] text-[#909090]">{dosen}</p>
        <p className="mt-3 text-[13px] leading-[22px] text-[#4B5563]">{deskripsi}</p>

        {!sudahTerdaftar && (
          <button
            type="button"
            onClick={() => setModalToken(true)}
            className="mt-5 w-full rounded-lg bg-[#116E63] py-3.5 text-[14px] font-semibold text-white"
          >
            Gabung
          </button>
        )}

        {sudahTerdaftar && (
          <>
            <div className="mt-6 flex border-b border-[#E5E7EB]">
              {[
                ["pertemuan", "Pertemuan"],
                ["tugas", "Tugas dan kuis"],
                ["materi", "Materi dibagikan"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`flex-1 border-b-2 pb-3 text-[12px] ${
                    tab === key
                      ? "border-[#116E63] font-semibold text-[#111827]"
                      : "border-transparent font-medium text-[#6B7280]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "pertemuan" && (
              <div className="mt-4 space-y-3">
                {sesi.length === 0 && (
                  <p className="py-5 text-center text-[12.5px] text-[#9CA3AF]">
                    Belum ada sesi pertemuan yang dibuat.
                  </p>
                )}
                {sesi.map((item, index) => {
                  const terkunci =
                    !item.jadwal_perkuliahan?.akses_bebas &&
                    new Date(item.tanggal_pelaksanaan) > new Date();
                  const isi = (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[14px] font-semibold text-[#111827]">
                          {item.judul_sesi || `Pertemuan ${index + 1}`}
                        </p>
                        <Chip tone={item.metode_pertemuan === "synchronous" ? "primary" : "muted"}>
                          {item.metode_pertemuan === "synchronous" ? "Synchronous" : "Asynchronous"}
                        </Chip>
                      </div>
                      <p className="mt-1 text-[12px] text-[#6B7280]">{item.materi || "-"}</p>
                      <p className="mt-2 text-[12px] text-[#9CA3AF]">
                        {tanggalPanjang(item.tanggal_pelaksanaan, item.jam_mulai, item.jam_berakhir)}
                      </p>
                      {terkunci && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#D97706]">
                          <Clock3 size={13} aria-hidden="true" />
                          {`Dijadwalkan: ${tanggalPanjang(item.tanggal_pelaksanaan, item.jam_mulai, item.jam_berakhir)}`}
                        </p>
                      )}
                    </>
                  );
                  return terkunci ? (
                    <button
                      key={item.id_sesi}
                      type="button"
                      onClick={() => setSesiTerkunci(item)}
                      className="block w-full rounded-xl bg-gradient-to-br from-white to-[#E2EBE8] p-4 text-left"
                    >
                      {isi}
                    </button>
                  ) : (
                    <Link
                      key={item.id_sesi}
                      to={`/mahasiswa/sesi/${item.id_sesi}`}
                      className="block rounded-xl bg-gradient-to-br from-white to-[#E2EBE8] p-4"
                    >
                      {isi}
                    </Link>
                  );
                })}
              </div>
            )}

            {tab === "tugas" && (
              <div className="mt-4 space-y-3">
                {tugas.length === 0 && (
                  <p className="py-5 text-center text-[12.5px] text-[#9CA3AF]">
                    Belum ada tugas yang dibagikan.
                  </p>
                )}
                {tugas.map((item) => (
                  <div key={item.id} className="rounded-xl border border-[#E5E7EB] bg-white p-4">
                    <p className="text-[14px] font-bold text-[#111827]">{item.judul_tugas}</p>
                    <p className="mt-1 text-[12px] text-[#6B7280]">
                      {dosen} Membagikan tugas
                    </p>
                    <p className="mt-1 text-[12px] text-[#9CA3AF]">
                      {tanggalPanjang(item.batas_waktu)}
                    </p>
                    <p className="mt-2 text-[13px] text-[#4B5563]">
                      {item.deskripsi_tugas}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <Chip tone={item.nilai != null ? "primary" : "muted"}>
                        {item.nilai != null
                          ? `Sudah Dinilai · Nilai: ${item.nilai}`
                          : item.status_pengerjaan === "sudah_dikerjakan"
                            ? "Sudah Dikerjakan"
                            : "Belum Dikerjakan"}
                      </Chip>
                      <Link
                        to={`/mahasiswa/sesi/${item.id_sesi}`}
                        className="rounded-md bg-[#116E63] px-3 py-2 text-[12px] font-semibold text-white"
                      >
                        Lihat tugas
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "materi" && (
              <div className="mt-4 space-y-3">
                {materi.length === 0 && (
                  <p className="py-5 text-center text-[12.5px] text-[#9CA3AF]">
                    Belum ada materi dibagikan
                  </p>
                )}
                {materi.map((item, index) => {
                  const files = Array.isArray(item.file_materi) ? item.file_materi : [];
                  const video = item.link_video_pembelajaran?.match(
                    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/,
                  );
                  return (
                    <div key={item.id_materi || item.id || index} className="rounded-xl bg-white p-4">
                      <p className="text-[14px] font-bold text-[#111827]">
                        {item.judul_materi || "Pelajari materi berikut ini"}
                      </p>
                      <p className="mt-1 text-[13px] text-[#4B5563]">
                        {item.deskripsi || "-"}
                      </p>
                      {files.map((file, i) => (
                        <div key={i} className="mt-3 flex items-center justify-between gap-3">
                          <span className="truncate text-[12px] text-[#6B7280]">
                            {file.split("/").pop()}
                          </span>
                          <button
                            type="button"
                            onClick={() => pesertaEkstraService.downloadMateri(item.id_materi || item.id)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#116E63]"
                          >
                            <Download size={13} aria-hidden="true" /> Unduh
                          </button>
                        </div>
                      ))}
                      {video && (
                        <iframe
                          title={item.judul_materi}
                          src={`https://www.youtube-nocookie.com/embed/${video[1]}`}
                          className="mt-3 aspect-video w-full rounded-lg"
                          allowFullScreen
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {sesiTerkunci && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white text-center shadow-xl">
            <div className="flex flex-col items-center px-6 pt-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
                <Clock3 size={30} aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-[16px] font-bold text-[#111827]">Akses Terkunci</h2>
              <p className="mt-2 text-[13px] leading-5 text-[#6B7280]">
                Sesi pertemuan ini belum bisa diakses karena belum sesuai tanggalnya.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSesiTerkunci(null)}
              className="mt-6 w-full border-t border-[#F3F4F6] py-3.5 text-[14px] font-semibold text-[#2563EB]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {modalToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5">
          <div className="relative w-full max-w-[340px] rounded-2xl bg-white p-5 shadow-xl">
            <button
              type="button"
              onClick={() => setModalToken(false)}
              aria-label="Tutup"
              className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#116E63] text-white"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <p className="text-[14px] font-semibold text-[#111827]">
              Masukkan Token Enrollment 6 karakter untuk melanjutkan
            </p>
            <input
              value={token}
              onChange={(event) => setToken(event.target.value.toUpperCase())}
              placeholder="Token Enrollment..."
              autoCapitalize="characters"
              className="mt-4 h-11 w-full rounded-lg border border-[#E5E7EB] px-3 text-[13px] uppercase outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
            />
            <button
              type="button"
              onClick={gabung}
              disabled={proses}
              className="mt-4 w-full rounded-lg bg-[#116E63] py-3 text-[14px] font-semibold text-white disabled:opacity-60"
            >
              {proses ? "Memproses..." : "Bergabung"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
