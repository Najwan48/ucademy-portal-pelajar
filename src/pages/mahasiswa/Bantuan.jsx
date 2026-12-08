import { Mail, MessageCircleQuestion } from "lucide-react";
import { Card, PageIntro } from "../../components/mahasiswa/PageUI";

const faq = [
  {
    tanya: "Bagaimana cara mengikuti sebuah course?",
    jawab:
      "Buka menu Short Course, pilih course yang tersedia, lalu masuk ke halaman detail. Masukkan token enrollment enam karakter yang diberikan pengajar, kemudian tekan Daftar Sekarang.",
  },
  {
    tanya: "Di mana saya bisa melihat jadwal kelas?",
    jawab:
      "Buka menu Jadwal di sidebar. Di sana seluruh pertemuan dari course yang kamu ikuti ditampilkan berdasarkan tanggal.",
  },
  {
    tanya: "Bagaimana cara mengerjakan tugas dan kuis?",
    jawab:
      "Buka menu Tugas & Kuis, pilih course, lalu tekan Lihat detail pada tugas. Tugas dikerjakan lewat tautan CBT yang disediakan pengajar; token CBT bisa disalin dari halaman detail tersebut.",
  },
  {
    tanya: "Mengapa nomor induk tidak bisa diubah?",
    jawab:
      "Nomor induk tertaut dengan akun resmi kampus. Jika ada data yang tidak sesuai, hubungi pengelola sistem u Academy melalui email bantuan.",
  },
];

export default function Bantuan() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageIntro
        title="Bantuan"
        description="Jawaban untuk pertanyaan yang paling sering ditanyakan Pelajar."
      />

      <Card>
        <ul className="divide-y divide-gray-100">
          {faq.map((item, index) => (
            <li key={item.tanya} className="px-6 py-5">
              <div className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF2EE] text-[12px] font-bold text-[#0E5C46]">
                  {index + 1}
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-[#1E293B]">
                    {item.tanya}
                  </h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
                    {item.jawab}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-wrap items-center gap-4 p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#0E5C46]">
          <MessageCircleQuestion size={20} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[14px] font-bold text-[#1E293B]">
            Masih butuh bantuan?
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Kirim pertanyaan kamu ke tim pengelola u Academy.
          </p>
        </div>
        <a
          href="mailto:ucademyofficial@gmail.com"
          className="inline-flex items-center gap-2 rounded-lg bg-[#0E5C46] px-4 py-2.5 text-[12px] font-bold text-white hover:bg-[#0A4736]"
        >
          <Mail size={14} aria-hidden="true" />
          ucademyofficial@gmail.com
        </a>
      </Card>
    </div>
  );
}
