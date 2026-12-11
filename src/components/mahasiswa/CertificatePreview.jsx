import { jsPDF } from "jspdf";
import { useMemo } from "react";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

const LEBAR_ASLI = 1122;
const TINGGI_ASLI = 794;

function predikat(avg) {
  if (avg >= 85) return "A";
  if (avg >= 80) return "A-";
  if (avg >= 75) return "B+";
  if (avg >= 70) return "B";
  if (avg >= 65) return "B-";
  if (avg >= 60) return "C+";
  if (avg >= 55) return "C";
  if (avg >= 40) return "D";
  return "E";
}

function angka(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function tanggal(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function TabelNilai({ nilai, fontSize = 10, color = "#111827" }) {
  const avg = nilai.length
    ? nilai.reduce((sum, item) => sum + Number(item.nilai || 0), 0) / nilai.length
    : 0;

  return (
    <table className="w-full" style={{ fontSize, color }}>
      <thead>
        <tr className="border-b" style={{ borderColor: color }}>
          <th className="py-1 text-left font-bold">Pertemuan</th>
          <th className="py-1 text-left font-bold">Tugas</th>
          <th className="py-1 text-center font-bold">Nilai</th>
        </tr>
      </thead>
      <tbody>
        {nilai.length === 0 ? (
          <tr>
            <td colSpan={3} className="py-1 text-center">
              Tidak ada nilai tugas
            </td>
          </tr>
        ) : (
          nilai.map((item, index) => (
            <tr key={index} className="border-b border-black/20">
              <td className="py-0.5">Pertemuan Ke-{item.pertemuan}</td>
              <td className="py-0.5">{item.tugas}</td>
              <td className="py-0.5 text-center">{item.nilai}</td>
            </tr>
          ))
        )}
      </tbody>
      {nilai.length > 0 && (
        <tfoot>
          <tr className="border-t-2 font-bold" style={{ borderColor: color }}>
            <td colSpan={2} className="py-1 text-right">
              Rata-rata Nilai Akhir
            </td>
            <td className="py-1 text-center">
              {angka(avg)} ({predikat(avg)})
            </td>
          </tr>
        </tfoot>
      )}
    </table>
  );
}

export function CertificatePreview({ sertifikat, course, dosen }) {
  const layout = useMemo(() => {
    const data = sertifikat.template?.layout_data;
    if (!data) return [];
    if (Array.isArray(data)) return data;
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }, [sertifikat.template?.layout_data]);

  const nilai = sertifikat.daftar_nilai || [];
  const avg = nilai.length
    ? nilai.reduce((sum, item) => sum + Number(item.nilai || 0), 0) / nilai.length
    : 0;
  const mhs = sertifikat.peserta?.mahasiswa || {};
  const gambar =
    sertifikat.template?.file_background
      ? `${API_BASE}/template-sertifikat/${sertifikat.template.id_template}/download-background`
      : "/mobile-assets/sertifikat.png";

  const teksVariabel = (id) => {
    switch (id) {
      case "nama_peserta":
        return mhs.nama_lengkap || "-";
      case "npm":
        return mhs.nomor_induk || "-";
      case "nomor_sertifikat":
        return sertifikat.nomor_sertifikat || "-";
      case "mata_kuliah_kelas":
        return course || "-";
      case "nama_dosen":
        return dosen || "-";
      case "tanggal_terbit":
        return tanggal(sertifikat.tanggal_terbit);
      case "status_kelulusan":
        return "LULUS";
      case "nilai_tugas":
        return `Nilai: ${angka(avg)} (${predikat(avg)})`;
      default:
        return "";
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
      <div className="relative aspect-[1122/794] w-full">
        <img
          src={gambar}
          alt="Background sertifikat"
          className="absolute inset-0 h-full w-full object-contain"
          onError={(event) => {
            event.currentTarget.src = "/mobile-assets/sertifikat.png";
          }}
        />

        {layout.length === 0 ? (
          <div className="absolute inset-[7%] flex flex-col items-center justify-center rounded-lg bg-white/80 px-[6%] py-3 text-center shadow-sm">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#116E63] sm:text-lg">
              SERTIFIKAT PELATIHAN
            </p>
            <p className="mt-1 text-[8px] text-[#6B7280] sm:text-xs">
              Diberikan kepada
            </p>
            <p className="mt-1 text-[15px] font-extrabold text-[#111827] sm:text-2xl">
              {mhs.nama_lengkap || "-"}
            </p>
            <p className="text-[8px] text-[#6B7280] sm:text-xs">
              NPM {mhs.nomor_induk || "-"}
            </p>
            <p className="mt-2 max-w-[80%] text-[9px] leading-4 text-[#374151] sm:text-xs">
              atas penyelesaian short course {course || "-"} yang diselenggarakan
              oleh u-Cademy.
            </p>
            <div className="mt-2 w-[70%] bg-white/80 p-1 sm:p-2">
              <TabelNilai nilai={nilai} fontSize={7} />
            </div>
            <div className="mt-2 flex w-[80%] items-end justify-between text-[7px] text-[#374151] sm:text-[10px]">
              <div className="text-left">
                <p className="font-bold">LULUS</p>
                <p>{tanggal(sertifikat.tanggal_terbit)}</p>
              </div>
              <p className="font-semibold">{sertifikat.nomor_sertifikat}</p>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(sertifikat.nomor_sertifikat)}`}
                alt="QR sertifikat"
                className="h-8 w-8 sm:h-12 sm:w-12"
                onError={(event) => {
                  event.currentTarget.style.visibility = "hidden";
                }}
              />
            </div>
          </div>
        ) : (
          layout.map((el, index) => {
            if (el.isHidden) return null;
            const pos = {
              position: "absolute",
              left: `${(el.x / LEBAR_ASLI) * 100}%`,
              top: `${(el.y / TINGGI_ASLI) * 100}%`,
              width: `${(el.width / LEBAR_ASLI) * 100}%`,
              color: el.color || "#111827",
              fontSize: `${Math.max((el.fontSize || 12) / 14, 6)}px`,
              fontWeight:
                el.fontWeight === "bold" || el.fontWeight === "semibold"
                  ? 700
                  : 400,
              textAlign: el.textAlign || "center",
              fontFamily: el.fontFamily ? `'${el.fontFamily}', sans-serif` : "inherit",
            };

            if (el.id === "qr_code") {
              return (
                <img
                  key={index}
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(sertifikat.nomor_sertifikat)}`}
                  alt="QR sertifikat"
                  style={{
                    ...pos,
                    height: `${(el.height / TINGGI_ASLI) * 100}%`,
                    objectFit: "contain",
                  }}
                  onError={(event) => {
                    event.currentTarget.style.visibility = "hidden";
                  }}
                />
              );
            }

            if (el.id === "daftar_nilai") {
              return (
                <div
                  key={index}
                  style={{
                    ...pos,
                    height: `${(el.height / TINGGI_ASLI) * 100}%`,
                    textAlign: "left",
                  }}
                >
                  <TabelNilai nilai={nilai} fontSize={Math.max((el.fontSize || 12) / 14, 6)} />
                </div>
              );
            }

            return (
              <p key={index} style={pos} className="truncate">
                {teksVariabel(el.id)}
              </p>
            );
          })
        )}
      </div>
    </div>
  );
}

/** Unduh sertifikat sebagai PDF buatan browser. */
// eslint-disable-next-line react-refresh/only-export-components
export function unduhSertifikatPdf(sertifikat, course, dosen) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const nilai = sertifikat.daftar_nilai || [];
  const avg = nilai.length
    ? nilai.reduce((sum, item) => sum + Number(item.nilai || 0), 0) / nilai.length
    : 0;
  const mhs = sertifikat.peserta?.mahasiswa || {};

  doc.setDrawColor(17, 110, 99);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, 277, 187);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(17, 110, 99);
  doc.text("SERTIFIKAT PELATIHAN", 148, 32, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text("Diberikan kepada", 148, 46, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 20);
  doc.text(mhs.nama_lengkap || "-", 148, 58, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`NPM: ${mhs.nomor_induk || "-"}`, 148, 67, { align: "center" });
  doc.text(
    `Atas penyelesaian short course ${course || "-"} yang diselenggarakan oleh u-Cademy.`,
    148,
    80,
    { align: "center" },
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Pertemuan", 40, 98);
  doc.text("Tugas", 105, 98);
  doc.text("Nilai", 250, 98, { align: "center" });
  doc.line(35, 101, 262, 101);

  doc.setFont("helvetica", "normal");
  let y = 108;
  nilai.forEach((item) => {
    doc.text(`Pertemuan Ke-${item.pertemuan}`, 40, y);
    doc.text(String(item.tugas || ""), 105, y);
    doc.text(String(item.nilai ?? ""), 250, y, { align: "center" });
    y += 7;
  });

  doc.setFont("helvetica", "bold");
  doc.line(35, y, 262, y);
  doc.text("Rata-rata Nilai Akhir", 190, y + 7, { align: "right" });
  doc.text(`${angka(avg)} (${predikat(avg)})`, 250, y + 7, { align: "center" });

  doc.setFontSize(12);
  doc.text("LULUS", 40, 180);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(tanggal(sertifikat.tanggal_terbit), 40, 188);
  doc.text(sertifikat.nomor_sertifikat || "-", 262, 188, { align: "right" });
  doc.text(`Pengajar: ${dosen || "-"}`, 148, 188, { align: "center" });

  doc.save(`Sertifikat-${(sertifikat.nomor_sertifikat || "u-Cademy").replace(/[^\w-]/g, "_")}.pdf`);
}
