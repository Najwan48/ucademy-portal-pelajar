import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, ChevronDown, Copy, X } from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import tugasService from "../../services/tugasService";
import forumDiskusiService from "../../services/forumDiskusiService";
import { useNotification } from "../../context/NotificationContext";
import { Chip, Loading, Panel } from "../../components/mahasiswa/MobileUI";

const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
const hariNama = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function tenggat(value) {
  if (!value) return "-";
  const d = new Date(value);
  return `${hariNama[d.getDay()]}, ${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function fileIcon(nama) {
  const ext = (nama || "").split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "/mobile-assets/pdf.png";
  if (["doc", "docx"].includes(ext)) return "/mobile-assets/doc.png";
  if (["xls", "xlsx"].includes(ext)) return "/mobile-assets/xls.png";
  if (["ppt", "pptx"].includes(ext)) return "/mobile-assets/ppt.png";
  if (["png", "jpg", "jpeg"].includes(ext)) return "/mobile-assets/img.png";
  return "/mobile-assets/other.png";
}

export default function DetailSesi() {
  const { idSesi } = useParams();
  const [data, setData] = useState(null);
  const [materi, setMateri] = useState([]);
  const [tugas, setTugas] = useState([]);
  const [forum, setForum] = useState([]);
  const [presensi, setPresensi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tugasAktif, setTugasAktif] = useState(null);
  const { showError, showSuccess } = useNotification();

  useEffect(() => {
    let active = true;
    Promise.all([
      pesertaEkstraService.getSesi(idSesi),
      pesertaEkstraService.getMateriSesi(idSesi),
      tugasService.getBySesi(idSesi),
      forumDiskusiService.getBySesi(idSesi),
      pesertaEkstraService.getPresensiSaya(idSesi),
    ])
      .then(([sesi, daftarMateri, daftarTugas, daftarForum, absen]) => {
        if (!active) return;
        setData(sesi);
        setMateri(daftarMateri);
        setTugas(daftarTugas);
        setForum(daftarForum.data.slice(-2));
        setPresensi(absen);
      })
      .catch(() => active && setData(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [idSesi]);

  if (loading) return <Loading label="Memuat detail sesi..." />;
  if (!data) {
    return <Panel>Detail sesi belum dapat dimuat.</Panel>;
  }

  const asynchronous = data.metode_pertemuan === "asynchronous";
  const statusHadir = presensi?.status_kehadiran;
  const statusLabel = {
    hadir: "Hadir",
    izin: "Izin",
    sakit: "Sakit",
    alpha: "Alpha",
  }[statusHadir];

  const tandaiHadir = async () => {
    setBusy(true);
    try {
      await pesertaEkstraService.hadirSendiri(idSesi);
      setPresensi({ status_kehadiran: "hadir" });
      showSuccess("Anda telah menandai kehadiran");
    } catch {
      showError("Gagal menyimpan kehadiran");
    } finally {
      setBusy(false);
    }
  };

  const unduh = (item) => {
    const files = Array.isArray(item.file_materi)
      ? item.file_materi
      : item.file_materi
        ? [item.file_materi]
        : [];
    if (!files.length) {
      showError("Terjadi kesalahan saat mengunduh materi.");
      return;
    }
    pesertaEkstraService.downloadFiles(files);
  };

  return (
    <div className="space-y-5">
      <Panel>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[15px] font-semibold text-[#1F2937]">
              {data.judul_sesi || "Pertemuan 1"}
            </p>
            <p className="mt-1 text-[13px] text-[#4B5563]">
              {data.jadwal_perkuliahan?.mata_kuliah?.nama_mk || "Pemrograman perangkat lunak"}
            </p>
          </div>
          <Chip tone={asynchronous ? "muted" : "primary"}>
            {asynchronous ? "Asynchronous" : "Synchronous"}
          </Chip>
        </div>
        <div className="mt-4 space-y-2 border-t border-[#F3F4F6] pt-4 text-[13px] text-[#4B5563]">
          <p>
            Pertemuan {data.pertemuan_ke} ·{" "}
            {data.tanggal_pelaksanaan
              ? new Date(data.tanggal_pelaksanaan).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "-"}{" "}
            {(data.jam_mulai || "").slice(0, 5)} - {(data.jam_berakhir || "").slice(0, 5)}
          </p>
          <p>{data.materi || "Pengenalan dasar HTML"}</p>
        </div>
      </Panel>

      {!asynchronous && (
        <Panel>
          <h2 className="text-[15px] font-bold text-[#111827]">Link Gmeet/Zoom</h2>
          {data.link_kelas_daring ? (
            <a
              href={data.link_kelas_daring}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block break-all text-[13px] text-[#2563EB] underline"
            >
              {data.link_kelas_daring}
            </a>
          ) : (
            <p className="mt-2 text-[13px] text-[#9CA3AF]">
              Belum ada link conference yang dibagikan.
            </p>
          )}
        </Panel>
      )}

      <Panel>
        <h2 className="mb-2 text-[15px] font-bold text-[#111827]">Topik sesi</h2>
        <p className="text-[13px] leading-5 text-[#4B5563]">
          {data.materi || "Silakan pelajari materi berikut sebelum memulai sesi kursus."}
        </p>
        <h2 className="mb-2 mt-5 text-[15px] font-bold text-[#111827]">Materi</h2>
        <p className="mb-3 text-[13px] text-[#6B7280]">
          Silakan pelajari materi berikut sebelum memulai sesi kursus.
        </p>
        {materi.length === 0 && (
          <p className="text-[13px] text-[#9CA3AF]">Belum ada materi yang dibagikan.</p>
        )}
        {materi.map((item, index) => {
          const files = Array.isArray(item.file_materi) ? item.file_materi : [];
          const video = item.link_video_pembelajaran?.match(
            /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/,
          );
          return (
            <div key={item.id_materi || item.id || index} className="mb-4 rounded-xl border border-[#F3F4F6] p-3">
              <p className="text-[13px] font-semibold text-[#111827]">
                {item.judul_materi}
              </p>
              <p className="mt-1 text-[12px] text-[#6B7280]">
                {item.deskripsi || "-"}
              </p>
              {files.map((file, i) => (
                <div key={i} className="mt-2 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <img src={fileIcon(file)} alt="" className="h-5 w-5" />
                    <span className="truncate text-[12px] text-[#6B7280]">
                      {file.split("/").pop()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => unduh(item)}
                    className="text-[12px] font-semibold text-[#116E63]"
                  >
                    Unduh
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

        <div className="mt-4 border-t border-[#F3F4F6] pt-4">
          {asynchronous ? (
            <button
              type="button"
              onClick={tandaiHadir}
              disabled={busy || statusHadir === "hadir"}
              className="flex items-center gap-2 text-left text-[13px] font-medium text-[#374151]"
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
                  statusHadir === "hadir"
                    ? "border-[#116E63] bg-[#116E63] text-white"
                    : "border-[#9CA3AF]"
                }`}
              >
                {statusHadir === "hadir" && <Check size={13} aria-hidden="true" />}
              </span>
              {busy
                ? "Menyimpan..."
                : statusHadir === "hadir"
                  ? "✓ Anda telah menandai kehadiran"
                  : "Tandai saya telah membaca materi ini"}
            </button>
          ) : (
            <p className="text-[13px] font-semibold text-[#116E63]">
              {statusLabel || "Belum diabsen oleh pengajar"}
            </p>
          )}
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-2 text-[15px] font-bold text-[#111827]">Tugas dan kuis</h2>
        {tugas.length === 0 && (
          <p className="text-[13px] text-[#9CA3AF]">Belum ada tugas yang dibagikan.</p>
        )}
        {tugas.map((item) => (
          <div key={item.id} className="mb-3 rounded-xl border border-[#F3F4F6] p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[14px] font-semibold text-[#111827]">
                  {item.judul_tugas}
                </p>
                <p className="mt-1 text-[12px] font-medium text-[#EF4444]">
                  {`Tenggat: ${tenggat(item.batas_waktu)}`}
                </p>
              </div>
              <Chip tone={item.nilai != null ? "primary" : "muted"}>
                {item.nilai != null ? "Sudah Dinilai" : "Belum Dikerjakan"}
              </Chip>
            </div>
            {item.nilai != null && (
              <p className="mt-1 text-[13px] font-bold text-[#116E63]">
                Nilai: {item.nilai}
              </p>
            )}
            <button
              type="button"
              onClick={() => setTugasAktif(item)}
              className="mt-3 rounded-md bg-[#116E63] px-3 py-2 text-[12px] font-semibold text-white"
            >
              Lihat Detail
            </button>
          </div>
        ))}
      </Panel>

      <Panel>
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-[#111827]">Forum diskusi</h2>
          <ChevronDown size={18} className="text-[#9CA3AF]" aria-hidden="true" />
        </div>
        {forum.length === 0 && (
          <p className="mt-2 text-[13px] text-[#9CA3AF]">
            Belum ada diskusi di forum ini.
          </p>
        )}
        <div className="mt-3 space-y-2">
          {forum.map((item) => {
            const own = item.id_pengirim === item.currentUserId;
            return (
              <div
                key={item.id_pesan}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-[11px] ${
                  own ? "ml-auto bg-[#D1FAE5]" : "mr-auto bg-[#E5E5E5]"
                }`}
              >
                <p className="font-semibold text-[#1F2937]">{item.nama_pengirim}</p>
                <p className="mt-1 text-[#374151]">{item.isi_pesan}</p>
              </div>
            );
          })}
        </div>
        <Link
          to={`/mahasiswa/forum/${idSesi}`}
          className="mt-3 inline-block text-[12px] font-semibold text-[#116E63] underline"
        >
          Lihat forum diskusi
        </Link>
      </Panel>

      {tugasAktif && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">
          <div className="max-h-[80vh] w-full max-w-[90%] overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-[#1F2937]">Detail Tugas</h2>
              <button type="button" onClick={() => setTugasAktif(null)} aria-label="Tutup">
                <X size={16} className="text-[#6B7280]" />
              </button>
            </div>
            <p className="mt-4 text-[16px] font-bold text-[#116E63]">
              {tugasAktif.judul_tugas}
            </p>
            <p className="mt-2 text-[14px] text-[#4B5563]">
              {tugasAktif.deskripsi_tugas || "Tidak ada deskripsi untuk tugas ini."}
            </p>
            <dl className="mt-4 space-y-3 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-[#EF4444]">Tenggat Waktu:</dt>
                <dd className="text-right">{tenggat(tugasAktif.batas_waktu)}</dd>
              </div>
              {tugasAktif.link_cbt && (
                <div className="flex justify-between gap-3">
                  <dt className="font-semibold text-[#2563EB]">Link CBT:</dt>
                  <dd>
                    <a
                      href={tugasAktif.link_cbt}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#2563EB] underline"
                    >
                      Buka CBT
                    </a>
                  </dd>
                </div>
              )}
              {tugasAktif.token_cbt && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold">Token CBT:</dt>
                  <dd className="flex items-center gap-2 rounded-md bg-[#F3F4F6] px-2 py-1 tracking-[1px]">
                    {tugasAktif.token_cbt}
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(tugasAktif.token_cbt)}
                      aria-label="Salin token"
                      className="rounded bg-[#ECFDF5] p-1 text-[#116E63]"
                    >
                      <Copy size={13} aria-hidden="true" />
                    </button>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
