import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Send, X } from "lucide-react";
import forumDiskusiService from "../../services/forumDiskusiService";
import { pesertaKursusDetailService } from "../../services/pesertaKursusDetailService";
import { usePesertaKursus } from "../../hooks/usePesertaKursus";
import { useProfile } from "../../hooks/useProfile";
import { useNotification } from "../../context/NotificationContext";
import { EmptyPanel, Loading, Panel } from "../../components/mahasiswa/MobileUI";

const SEKARANG = Date.now();

function PilihPertemuan() {
  const { courses } = usePesertaKursus();
  const navigate = useNavigate();
  const [idJadwal, setIdJadwal] = useState("");
  const [sesi, setSesi] = useState([]);

  useEffect(() => {
    if (!idJadwal) return;
    let active = true;
    pesertaKursusDetailService.getSesi(idJadwal)
      .then((data) => active && setSesi(data))
      .catch(() => active && setSesi([]));
    return () => {
      active = false;
    };
  }, [idJadwal]);

  return (
    <Panel>
      <h2 className="text-[15px] font-bold text-[#111827]">Pilih pertemuan</h2>
      <label className="mt-4 block text-[13px] font-semibold text-[#374151]" htmlFor="forum-kursus">
        Kursus
      </label>
      <select
        id="forum-kursus"
        value={idJadwal}
        onChange={(event) => setIdJadwal(event.target.value)}
        className="mt-2 h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-[13px] outline-none"
      >
        <option value="">Pilih kursus...</option>
        {(courses.diambil || []).map((item) => (
          <option key={item.id} value={item.id}>{item.title}</option>
        ))}
      </select>
      {idJadwal && (
        <>
          <label className="mt-4 block text-[13px] font-semibold text-[#374151]" htmlFor="forum-sesi">
            Pertemuan
          </label>
          <select
            id="forum-sesi"
            defaultValue=""
            onChange={(event) => event.target.value && navigate(`/mahasiswa/forum/${event.target.value}`)}
            className="mt-2 h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-[13px] outline-none"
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
    </Panel>
  );
}

export default function ForumDiskusi() {
  const { idSesi } = useParams();
  const { user } = useProfile();
  const { showConfirm, showError } = useNotification();
  const [messages, setMessages] = useState([]);
  const [isi, setIsi] = useState("");
  const [balasan, setBalasan] = useState(null);
  const [edit, setEdit] = useState(null);
  const [opsi, setOpsi] = useState(null);
  const [loading, setLoading] = useState(Boolean(idSesi));
  const listEndRef = useRef(null);
  const pertamaRef = useRef(true);

  const load = async () => {
    if (!idSesi) return;
    setLoading(true);
    try {
      const data = await forumDiskusiService.getBySesi(idSesi);
      setMessages(data.data);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idSesi]);

  // Selalu mendarat di pesan terbaru (kayak chat di mobile).
  useEffect(() => {
    if (!listEndRef.current) return;
    listEndRef.current.scrollIntoView({
      behavior: pertamaRef.current ? "auto" : "smooth",
      block: "end",
    });
    pertamaRef.current = false;
  }, [messages]);

  const kirim = async (event) => {
    event.preventDefault();
    const teks = isi.trim();
    if (!teks || !idSesi) return;
    try {
      if (edit) await forumDiskusiService.update(edit.id_pesan, teks);
      else await forumDiskusiService.create({
        id_sesi: idSesi,
        isi_pesan: teks,
        ...(balasan ? { id_parent_pesan: balasan.id_pesan } : {}),
      });
      setIsi("");
      setBalasan(null);
      setEdit(null);
      await load();
    } catch {
      /* biarkan pesan tetap di input */
    }
  };

  const hapus = async (id) => {
    showConfirm("Anda yakin ingin menghapus pesan ini?", "Hapus Pesan", async () => {
      try {
        await forumDiskusiService.delete(id);
        setOpsi(null);
        await load();
      } catch {
        showError("Gagal menghapus pesan.");
      }
    });
  };

  const own = (item) => String(item.id_pengirim) === String(user?.id_user);

  const waktu = (value) => {
    if (!value) return "";
    const menit = Math.max(0, Math.floor((SEKARANG - new Date(value).getTime()) / 60000));
    if (menit < 1) return "Baru saja";
    if (menit < 60) return `${menit} menit yang lalu`;
    if (menit < 1440) return `${Math.floor(menit / 60)} jam yang lalu`;
    return `${Math.floor(menit / 1440)} hari yang lalu`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {idSesi && (
          <Link to="/mahasiswa/forum" aria-label="Kembali" className="text-[#4B5563]">
            <ChevronLeft size={20} aria-hidden="true" />
          </Link>
        )}
        <h1 className="text-[16px] font-bold text-[#111827]">Diskusi</h1>
      </div>

      {!idSesi && <PilihPertemuan />}

      {idSesi && loading && <Loading label="Memuat data..." />}
      {idSesi && !loading && messages.length === 0 && (
        <EmptyPanel title="Belum ada diskusi di forum ini." />
      )}

      {idSesi && !loading && (
        <div className="space-y-3">
          {messages.map((item) => (
            <div
              key={item.id_pesan}
              className={`flex items-end gap-2 ${own(item) ? "flex-row-reverse" : ""}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#116E63] text-[16px] font-bold text-white">
                {(item.nama_pengirim || "Anonim").slice(0, 1)}
              </span>
              <div className={`max-w-[75%] ${own(item) ? "text-right" : "text-left"}`}>
                {item.id_parent_pesan && (
                  <div className="mb-1 rounded-md border-l-4 border-[#116E63] bg-black/10 px-2 py-1 text-left text-[11px] text-[#4B5563]">
                    <span className="font-bold text-[#116E63]">
                      {item.parent_pengirim || "Membalas pesan"}
                    </span>
                    {item.parent_isi && (
                      <span className="block truncate italic">"{item.parent_isi}"</span>
                    )}
                  </div>
                )}
                <div
                  className={`rounded-[10px] px-3 py-2 ${own(item) ? "bg-[#D1FAE5]" : "bg-[#F3F4F6]"}`}
                >
                  <p className="text-right text-[10px] text-[#9CA3AF]">
                    {waktu(item.created_at)}
                    {item.updated_at &&
                    item.created_at &&
                    item.updated_at !== item.created_at
                      ? " · Diedit"
                      : ""}
                  </p>
                  <p className="text-[14px] leading-5 text-[#374151]">{item.isi_pesan}</p>
                  <button
                    type="button"
                    onClick={() => setOpsi(item)}
                    className="mt-1 text-[12px] font-bold text-[#111827]"
                  >
                    Balas
                  </button>
                </div>
              </div>
            </div>
          ))}
          <div ref={listEndRef} />
        </div>
      )}

      {idSesi && (balasan || edit) && (
        <div className="flex items-center justify-between rounded-lg bg-white px-4 py-2 text-[12px] font-bold text-[#116E63] shadow-sm">
          <span>{edit ? "Edit Pesan" : `Membalas ${balasan?.nama_pengirim || "Anonim"}`}</span>
          <button
            type="button"
            onClick={() => {
              setBalasan(null);
              setEdit(null);
              setIsi("");
            }}
            aria-label="Tutup"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {idSesi && (
        <form onSubmit={kirim} className="flex items-end gap-2">
          <textarea
            value={isi}
            onChange={(event) => setIsi(event.target.value)}
            placeholder="Ketik pesan..."
            aria-label="Ketik pesan..."
            rows={2}
            className="min-h-[48px] max-h-[100px] flex-1 resize-none rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#116E63]"
          />
          <button
            type="submit"
            disabled={!isi.trim()}
            aria-label="Kirim pesan"
            className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#116E63] text-white disabled:opacity-50"
          >
            <Send size={18} aria-hidden="true" />
          </button>
        </form>
      )}

      {opsi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5" onClick={() => setOpsi(null)}>
          <div className="w-[250px] overflow-hidden rounded-xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                setBalasan(opsi);
                setEdit(null);
                setOpsi(null);
              }}
              className="w-full border-b border-[#F3F4F6] px-4 py-3 text-left text-[16px] text-[#374151]"
            >
              Balas
            </button>
            {own(opsi) && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEdit(opsi);
                    setIsi(opsi.isi_pesan);
                    setBalasan(null);
                    setOpsi(null);
                  }}
                  className="w-full border-b border-[#F3F4F6] px-4 py-3 text-left text-[16px] text-[#374151]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => hapus(opsi.id_pesan)}
                  className="w-full px-4 py-3 text-left text-[16px] text-[#EF4444]"
                >
                  Hapus
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
