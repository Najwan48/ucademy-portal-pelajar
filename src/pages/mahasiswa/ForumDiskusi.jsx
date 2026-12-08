import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MessageCircle, Pencil, Send, Trash2, X } from "lucide-react";
import forumDiskusiService from "../../services/forumDiskusiService";
import { pesertaKursusDetailService } from "../../services/pesertaKursusDetailService";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import { useProfile } from "../../hooks/useProfile";
import {
  Card,
  EmptyState,
  LoadingState,
  PageIntro,
  formatTanggal,
} from "../../components/mahasiswa/PageUI";

function ForumPicker({ onPick }) {
  const { courses } = usePesertaKursus();
  const navigate = useNavigate();
  const [idJadwal, setIdJadwal] = useState("");
  const [sesi, setSesi] = useState([]);
  const diambil = courses.diambil || [];

  useEffect(() => {
    if (!idJadwal) {
      setSesi([]);
      return;
    }
    let active = true;
    pesertaKursusDetailService
      .getSesi(idJadwal)
      .then((data) => active && setSesi(data))
      .catch(() => active && setSesi([]));
    return () => {
      active = false;
    };
  }, [idJadwal]);

  return (
    <Card className="p-6">
      <label className="block text-[12px] font-bold text-[#475569]" htmlFor="forum-kursus">
        Course
      </label>
      <select
        id="forum-kursus"
        value={idJadwal}
        onChange={(event) => setIdJadwal(event.target.value)}
        className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
      >
        <option value="">Pilih course...</option>
        {diambil.map((course) => (
          <option key={course.id} value={course.id}>
            {course.title}
          </option>
        ))}
      </select>

      {idJadwal && (
        <>
          <label className="mt-5 block text-[12px] font-bold text-[#475569]" htmlFor="forum-sesi">
            Pertemuan
          </label>
          <select
            id="forum-sesi"
            onChange={(event) => onPick(event.target.value)}
            className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
            defaultValue=""
          >
            <option value="">Pilih pertemuan...</option>
            {sesi.map((item) => (
              <option key={item.id_sesi} value={item.id_sesi}>
                Pertemuan {item.pertemuan_ke} — {item.judul_sesi}
              </option>
            ))}
          </select>
        </>
      )}
    </Card>
  );
}

export default function ForumDiskusi() {
  const { idSesi } = useParams();
  const navigate = useNavigate();
  const { user } = useProfile();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(Boolean(idSesi));
  const [isi, setIsi] = useState("");
  const [balasan, setBalasan] = useState(null);
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    if (!idSesi) return;
    setLoading(true);
    setError(null);
    try {
      const data = await forumDiskusiService.getBySesi(idSesi);
      setMessages(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Forum belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [idSesi]);

  const userId = user?.id_user;

  const hapus = async (id) => {
    if (!window.confirm("Hapus pesan ini?")) return;
    setBusy(true);
    try {
      await forumDiskusiService.delete(id);
      await load();
    } finally {
      setBusy(false);
    }
  };

  const kirim = async (event) => {
    event.preventDefault();
    const teks = isi.trim();
    if (!teks || !idSesi) return;
    setBusy(true);
    try {
      if (edit) {
        await forumDiskusiService.update(edit.id_pesan, teks);
      } else {
        await forumDiskusiService.create({
          id_sesi: idSesi,
          isi_pesan: teks,
          ...(balasan ? { id_parent_pesan: balasan.id_pesan } : {}),
        });
      }
      setIsi("");
      setBalasan(null);
      setEdit(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Pesan gagal dikirim.");
    } finally {
      setBusy(false);
    }
  };

  const daftar = useMemo(() => messages, [messages]);

  return (
    <div className="space-y-6">
      <PageIntro
        title="Forum Diskusi"
        description="Bertanya dan berdiskusi dengan pengajar serta teman seangkat di setiap pertemuan."
        action={
          idSesi && (
            <Link
              to="/mahasiswa/forum"
              className="text-[12px] font-bold text-[#167A61] hover:underline"
            >
              Ganti pertemuan
            </Link>
          )
        }
      />

      {!idSesi && <ForumPicker onPick={(id) => navigate(`/mahasiswa/forum/${id}`)} />}

      {idSesi && loading && <LoadingState label="Memuat percakapan..." />}
      {idSesi && !loading && error && (
        <Card className="p-6">
          <p className="text-[13px] text-red-600">{error}</p>
          <button
            type="button"
            onClick={load}
            className="mt-3 text-[12px] font-bold text-[#167A61] hover:underline"
          >
            Coba lagi
          </button>
        </Card>
      )}

      {idSesi && !loading && !error && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card>
            <div className="max-h-[520px] space-y-4 overflow-y-auto px-6 py-5">
              {daftar.length === 0 && (
                <EmptyState
                  icon={MessageCircle}
                  title="Belum ada pesan"
                  description="Jadi yang pertama membuka diskusi di pertemuan ini."
                />
              )}
              {daftar.map((item) => {
                const own = String(item.id_pengirim) === String(userId);
                return (
                  <div
                    key={item.id_pesan}
                    className={`flex ${own ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        own
                          ? "rounded-br-sm bg-[#0E5C46] text-white"
                          : "rounded-bl-sm bg-[#F1F5F4] text-[#1E293B]"
                      }`}
                    >
                      {item.id_parent_pesan && (
                        <p
                          className={`mb-1 border-l-2 pl-2 text-[11px] italic ${
                            own ? "border-white/50 text-white/70" : "border-[#167A61] text-[#64748B]"
                          }`}
                        >
                          Membalas pesan sebelumnya
                        </p>
                      )}
                      <p className="flex items-center gap-2 text-[11px] font-bold opacity-80">
                        {item.nama_pengirim}
                        <span className="font-normal opacity-70">
                          {formatTanggal(item.created_at, true)}
                        </span>
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed">
                        {item.isi_pesan}
                      </p>
                      {own && (
                        <div className="mt-2 flex gap-3 text-[11px] font-bold">
                          <button
                            type="button"
                            onClick={() => {
                              setBalasan(item);
                              setEdit(null);
                            }}
                          >
                            Balas
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEdit(item);
                              setBalasan(null);
                              setIsi(item.isi_pesan);
                            }}
                            className="inline-flex items-center gap-1"
                          >
                            <Pencil size={11} aria-hidden="true" /> Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => hapus(item.id_pesan)}
                            disabled={busy}
                            className="inline-flex items-center gap-1"
                          >
                            <Trash2 size={11} aria-hidden="true" /> Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {(balasan || edit) && (
              <div className="flex items-center justify-between border-t border-gray-100 bg-[#F7FAF9] px-6 py-2.5 text-[12px] text-[#475569]">
                <span>
                  {edit ? "Mengubah pesan" : `Membalas ${balasan?.nama_pengirim}`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBalasan(null);
                    setEdit(null);
                    setIsi("");
                  }}
                  aria-label="Batalkan"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <form onSubmit={kirim} className="flex items-end gap-3 border-t border-gray-100 p-5">
              <textarea
                value={isi}
                onChange={(event) => setIsi(event.target.value)}
                rows={2}
                placeholder="Tulis pesan..."
                aria-label="Isi pesan"
                className="flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-[#167A61] focus:ring-2 focus:ring-[#167A61]/20"
              />
              <button
                type="submit"
                disabled={busy || !isi.trim()}
                aria-label="Kirim pesan"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0E5C46] text-white transition hover:bg-[#0A4736] disabled:opacity-50"
              >
                <Send size={17} aria-hidden="true" />
              </button>
            </form>
          </Card>

          <Card className="h-fit p-6">
            <h2 className="text-[14px] font-bold text-[#1E293B]">Tentang forum</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
              Gunakan forum untuk bertanya tentang materi, tugas, atau jadwal
              pertemuan. Pengajar akan memantau dan membalas pertanyaan kamu.
            </p>
            <p className="mt-4 text-[12px] leading-relaxed text-[#94A3B8]">
              Pesan yang kamu kirim dapat diubah atau dihapus selama masih
              berada di akunmu sendiri.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
