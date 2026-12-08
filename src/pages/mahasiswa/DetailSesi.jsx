import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  Check,
  Clipboard,
  ClipboardList,
  Download,
  ExternalLink,
  MessageCircle,
  Video,
} from "lucide-react";
import { pesertaEkstraService } from "../../services/pesertaEkstraService";
import tugasService from "../../services/tugasService";
import forumDiskusiService from "../../services/forumDiskusiService";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageIntro,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

function youtubeEmbed(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}

function fileIcon(name) {
  const ext = (name || "").split(".").pop()?.toLowerCase();
  if (["pdf"].includes(ext)) return "PDF";
  if (["doc", "docx"].includes(ext)) return "DOC";
  if (["xls", "xlsx"].includes(ext)) return "XLS";
  if (["ppt", "pptx"].includes(ext)) return "PPT";
  if (["png", "jpg", "jpeg", "gif"].includes(ext)) return "IMG";
  return "FILE";
}

export default function DetailSesi() {
  const { idSesi } = useParams();
  const [data, setData] = useState(null);
  const [materi, setMateri] = useState([]);
  const [tugas, setTugas] = useState([]);
  const [forum, setForum] = useState([]);
  const [presensi, setPresensi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tugasAktif, setTugasAktif] = useState(null);
  const [pesan, setPesan] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sesi, daftarMateri, daftarTugas, daftarForum, absen] =
        await Promise.all([
          pesertaEkstraService.getSesi(idSesi),
          pesertaEkstraService.getMateriSesi(idSesi),
          tugasService.getBySesi(idSesi),
          forumDiskusiService.getBySesi(idSesi),
          pesertaEkstraService.getPresensiSaya(idSesi),
        ]);
      setData(sesi);
      setMateri(daftarMateri);
      setTugas(daftarTugas);
      setForum(daftarForum.data.slice(-2));
      setPresensi(absen);
    } catch (err) {
      setError(err.response?.data?.message || "Detail sesi belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [idSesi]);

  const tandaiHadir = async () => {
    setBusy(true);
    try {
      await pesertaEkstraService.hadirSendiri(idSesi);
      setPresensi({ status_kehadiran: "hadir" });
      setPesan("Kehadiran berhasil dicatat.");
    } catch {
      setPesan("Kehadiran gagal dicatat.");
    } finally {
      setBusy(false);
    }
  };

  const unduh = async (materiItem) => {
    setBusy(true);
    try {
      const jumlah = await pesertaEkstraService.downloadMateri(materiItem.id_materi);
      if (!jumlah) setPesan("File materi belum tersedia.");
    } catch {
      setPesan("File materi belum tersedia.");
    } finally {
      setBusy(false);
    }
  };

  const salinToken = async (token) => {
    try {
      await navigator.clipboard.writeText(token);
      setPesan("Token CBT berhasil disalin.");
    } catch {
      setPesan(`Token CBT: ${token}`);
    }
  };

  const asynchronous = data?.metode_pertemuan === "asynchronous";
  const statusHadir = presensi?.status_kehadiran;

  return (
    <div className="space-y-6">
      <PageIntro
        title={data?.judul_sesi || "Detail Pertemuan"}
        description={
          data
            ? `Pertemuan ${data.pertemuan_ke} · ${formatTanggal(data.tanggal_pelaksanaan)} · ${(data.jam_mulai || "").slice(0, 5)}–${(data.jam_berakhir || "").slice(0, 5)}`
            : "Materi, tugas, kehadiran, dan forum diskusi dalam satu pertemuan."
        }
        action={
          data?.id_jadwal && (
            <Link
              to={`/mahasiswa/kursus/${data.id_jadwal}`}
              className="text-[12px] font-bold text-[#167A61] hover:underline"
            >
              Detail course
            </Link>
          )
        }
      />

      {pesan && (
        <p className="rounded-lg border border-[#A7C9BC] bg-[#EAF2EE] px-4 py-3 text-[12px] font-bold text-[#0E5C46]">
          {pesan}
        </p>
      )}

      {loading && <LoadingState label="Memuat detail pertemuan..." />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && data && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#EAF2EE] px-2.5 py-1 text-[11px] font-bold text-[#0E5C46]">
                  {asynchronous ? "Asynchronous" : "Synchronous"}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B]">
                  <CalendarDays size={13} aria-hidden="true" />
                  {formatTanggal(data.tanggal_pelaksanaan)} · {(data.jam_mulai || "").slice(0, 5)}–{(data.jam_berakhir || "").slice(0, 5)}
                </span>
              </div>
              <h2 className="mt-4 text-[15px] font-bold text-[#1E293B]">Topik sesi</h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">
                {data.materi || "Topik belum diisi pengajar."}
              </p>
              {data.link_kelas_daring && (
                <a
                  href={data.link_kelas_daring}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#167A61] px-4 py-2 text-[12px] font-bold text-[#0E5C46] hover:bg-[#EAF2EE]"
                >
                  <Video size={14} aria-hidden="true" />
                  Link kelas daring
                </a>
              )}
            </Card>

            <Card>
              <div className="flex items-center gap-2 border-b border-gray-100 px-6 py-4">
                <BookOpen size={16} className="text-[#167A61]" aria-hidden="true" />
                <h2 className="text-[14px] font-bold text-[#1E293B]">Materi dibagikan</h2>
              </div>
              {materi.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="Belum ada materi"
                  description="Pengajar belum membagikan materi pada pertemuan ini."
                />
              ) : (
                <ul className="divide-y divide-gray-100">
                  {materi.map((item) => {
                    const video = youtubeEmbed(item.link_video_pembelajaran);
                    return (
                      <li key={item.id_materi} className="px-6 py-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-[#1E293B]">
                              {item.judul_materi}
                            </p>
                            <p className="mt-1 text-[12px] leading-relaxed text-[#64748B]">
                              {item.deskripsi || "-"}
                            </p>
                          </div>
                          {item.file_materi && (
                            <button
                              type="button"
                              onClick={() => unduh(item)}
                              disabled={busy}
                              className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#167A61] hover:underline disabled:opacity-50"
                            >
                              <Download size={13} aria-hidden="true" />
                              Unduh
                            </button>
                          )}
                        </div>
                        {Array.isArray(item.file_materi) &&
                          item.file_materi.map((file, index) => (
                            <span
                              key={index}
                              className="mt-2 mr-2 inline-flex items-center gap-1.5 rounded-md bg-[#F1F5F4] px-2 py-1 text-[11px] font-bold text-[#475569]"
                            >
                              {fileIcon(file)} · {file.split("/").pop().replace(/^[a-f0-9-]+_/, "")}
                            </span>
                          ))}
                        {video && (
                          <div className="mt-4 aspect-video overflow-hidden rounded-xl">
                            <iframe
                              src={video}
                              title={item.judul_materi}
                              allowFullScreen
                              className="h-full w-full"
                            />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            <Card>
              <div className="flex items-center gap-2 border-b border-gray-100 px-6 py-4">
                <ClipboardList size={16} className="text-[#167A61]" aria-hidden="true" />
                <h2 className="text-[14px] font-bold text-[#1E293B]">Tugas dan kuis</h2>
              </div>
              {tugas.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="Belum ada tugas"
                  description="Pengajar belum membagikan tugas di pertemuan ini."
                />
              ) : (
                <ul className="divide-y divide-gray-100">
                  {tugas.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                    >
                      <div>
                        <p className="text-[13px] font-bold text-[#1E293B]">
                          {item.judul_tugas}
                        </p>
                        <p className="mt-1 text-[11px] text-[#94A3B8]">
                          {formatTanggal(item.batas_waktu, true)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTugasAktif(item);
                          setPesan(null);
                        }}
                        className="text-[12px] font-bold text-[#167A61] hover:underline"
                      >
                        Lihat detail
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-[14px] font-bold text-[#1E293B]">Kehadiran</h2>
              {asynchronous ? (
                <>
                  <p className="mt-2 text-[12px] leading-relaxed text-[#64748B]">
                    Tandai diri kamu telah membaca materi pada pertemuan ini.
                  </p>
                  <button
                    type="button"
                    onClick={tandaiHadir}
                    disabled={busy || statusHadir === "hadir"}
                    className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[12px] font-bold transition ${
                      statusHadir === "hadir"
                        ? "bg-[#D1FAE5] text-[#065F46]"
                        : "bg-[#0E5C46] text-white hover:bg-[#0A4736] disabled:opacity-60"
                    }`}
                  >
                    <Check size={14} aria-hidden="true" />
                    {statusHadir === "hadir"
                      ? "Sudah ditandai hadir"
                      : "Tandai saya telah membaca materi"}
                  </button>
                </>
              ) : (
                <p className="mt-2 text-[13px] font-bold text-[#1E293B]">
                  {statusHadir
                    ? statusHadir.charAt(0).toUpperCase() + statusHadir.slice(1)
                    : "Belum diabsen oleh pengajar"}
                </p>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-2">
                <MessageCircle size={16} className="text-[#167A61]" aria-hidden="true" />
                <h2 className="text-[14px] font-bold text-[#1E293B]">Forum diskusi</h2>
              </div>
              {forum.length === 0 ? (
                <p className="mt-3 text-[12px] text-[#64748B]">
                  Belum ada pesan pada pertemuan ini.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {forum.map((item) => (
                    <li key={item.id_pesan} className="text-[12px]">
                      <p className="font-bold text-[#1E293B]">{item.nama_pengirim}</p>
                      <p className="mt-0.5 line-clamp-2 text-[#64748B]">
                        {item.isi_pesan}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to={`/mahasiswa/forum/${idSesi}`}
                className="mt-5 inline-block text-[12px] font-bold text-[#167A61] hover:underline"
              >
                Lihat forum diskusi
              </Link>
            </Card>
          </div>
        </div>
      )}

      {tugasAktif && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[16px] font-bold text-[#1E293B]">
                {tugasAktif.judul_tugas}
              </h2>
              <button
                type="button"
                onClick={() => setTugasAktif(null)}
                className="text-[12px] font-bold text-[#64748B]"
              >
                Tutup
              </button>
            </div>
            <p className="mt-2 text-[12px] text-red-600">
              Batas waktu: {formatTanggal(tugasAktif.batas_waktu, true)}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-[#475569]">
              {tugasAktif.deskripsi_tugas || "Tidak ada deskripsi."}
            </p>
            {tugasAktif.link_cbt && (
              <a
                href={tugasAktif.link_cbt}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0E5C46] px-4 py-2.5 text-[12px] font-bold text-white hover:bg-[#0A4736]"
              >
                Kerjakan di CBT
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
            {tugasAktif.token_cbt && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#F7FAF9] px-4 py-3">
                <div>
                  <p className="text-[11px] text-[#64748B]">Token CBT</p>
                  <p className="text-[14px] font-bold tracking-wider text-[#0E5C46]">
                    {tugasAktif.token_cbt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => salinToken(tugasAktif.token_cbt)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#167A61] hover:underline"
                >
                  <Clipboard size={13} aria-hidden="true" />
                  Salin
                </button>
              </div>
            )}
            {tugasAktif.nilai != null && (
              <p className="mt-4 text-[13px] font-bold text-[#1E293B]">
                Nilai: {tugasAktif.nilai}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
