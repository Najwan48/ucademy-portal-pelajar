import { BookOpenCheck, GraduationCap, Target } from "lucide-react";
import { Card, PageIntro } from "../../components/mahasiswa/PageUI";

export default function TentangKami() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageIntro
        title="Tentang Kami"
        description="Portal Pelajar u Academy — akses pembelajaran short course dari mana saja."
      />

      <Card className="flex flex-col items-center px-6 py-10 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#167A61] to-[#0E5C46] text-white">
          <GraduationCap size={30} aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-black tracking-tight text-[#0E5C46]">
          u Academy
        </h2>
        <p className="mt-1 text-[12px] font-bold uppercase tracking-wide text-[#F0A93B]">
          Portal Pelajar
        </p>
        <p className="mt-1 text-[12px] text-[#94A3B8]">Versi 1.0.0</p>
      </Card>

      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="p-6">
          <BookOpenCheck size={22} className="text-[#167A61]" aria-hidden="true" />
          <h2 className="mt-4 text-[15px] font-bold text-[#1E293B]">
            Apa itu u Academy?
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
            u Academy adalah sistem pembelajaran short course yang membantu
            Pelajar mengikuti kursus, mengakses materi, mengerjakan tugas, dan
            memantau progres belajar dalam satu tempat.
          </p>
        </Card>

        <Card className="p-6">
          <Target size={22} className="text-[#167A61]" aria-hidden="true" />
          <h2 className="mt-4 text-[15px] font-bold text-[#1E293B]">
            Visi kami
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
            Membuat pembelajaran praktis dan terukur, sehingga setiap Pelajar
            dapat mengembangkan kemampuan baru sesuai kebutuhan dunia kerja.
          </p>
        </Card>
      </div>

      <p className="text-center text-[12px] text-[#94A3B8]">
        © 2026 u Academy. Seluruh hak dilindungi.
      </p>
    </div>
  );
}
