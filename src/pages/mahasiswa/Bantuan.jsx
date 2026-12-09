import { Mail } from "lucide-react";
import { Panel } from "../../components/mahasiswa/MobileUI";

const faq = [
  {
    tanya: "Bagaimana cara mendaftar kursus di Ucademy?",
    jawab: 'Pilih menu "Kursus" dari halaman utama. Cari kursus yang Anda inginkan, lalu klik tombol "Gabung" dan masukkan Token Enrollment 6 karakter dari Pengajar.',
  },
  {
    tanya: "Di mana saya bisa melihat jadwal kursus?",
    jawab: 'Jadwal kursus dapat dilihat pada tab "Home" (Beranda) di bagian Jadwal Hari Ini. Anda juga dapat melihat kalender lengkap di menu Jadwal Kelas.',
  },
  {
    tanya: "Bagaimana cara mengumpulkan tugas?",
    jawab: 'Buka kursus yang bersangkutan, lalu masuk ke tab "Tugas dan Kuis". Pilih tugas yang ingin dikerjakan, lalu klik tombol "Lihat Tugas" dan Anda akan langsung diarahkan ke sistem CBT Ucademy untuk proses pengerjaan dan pengumpulan tugas.',
  },
  {
    tanya: "Kenapa saya tidak bisa mengubah NPM?",
    jawab: "NPM dan Tahun Angkatan adalah data permanen yang terkait dengan identitas akademik Anda. Jika terdapat kesalahan pencatatan, silakan hubungi admin akademik kampus.",
  },
];

export default function Bantuan() {
  return (
    <div className="space-y-4">
      <p className="px-1 text-[14px] leading-[22px] text-[#4B5563]">
        Berikut adalah beberapa pertanyaan yang sering ditanyakan seputar
        penggunaan aplikasi Ucademy.
      </p>

      {faq.map((item, index) => (
        <Panel key={index} className="border border-[#E5E7EB] p-4">
          <p className="text-[14px] font-bold text-[#111827]">{item.tanya}</p>
          <p className="mt-2 text-[13px] leading-5 text-[#4B5563]">{item.jawab}</p>
        </Panel>
      ))}

      <Panel className="bg-[#E0F2F1]">
        <p className="text-[14px] font-bold text-[#116E63]">Masih butuh bantuan?</p>
        <p className="mt-2 text-[13px] leading-5 text-[#374151]">
          Hubungi dukungan teknis kami melalui email di ucademyofficial@gmail.com
          atau kunjungi pusat layanan peserta.
        </p>
        <a
          href="mailto:ucademyofficial@gmail.com"
          className="mt-3 inline-flex items-center gap-2 text-[13px] font-bold text-[#116E63] hover:underline"
        >
          <Mail size={15} aria-hidden="true" />
          ucademyofficial@gmail.com
        </a>
      </Panel>
    </div>
  );
}
