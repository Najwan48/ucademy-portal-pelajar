import { Panel } from "../../components/mahasiswa/MobileUI";

export default function TentangKami() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center py-6 text-center">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-[#D9D9D9]">
          <svg viewBox="0 0 70 70" className="h-14 w-14" aria-hidden="true">
            <path
              d="M14 20c12-8 30-8 42 0v11c-14-7-28-7-42 0V20z"
              fill="#116E63"
            />
            <path
              d="M14 36c14 8 28 8 42 0v8c-14 9-28 9-42 0v-8z"
              fill="#10B981"
            />
          </svg>
        </div>
        <p className="mt-4 text-[24px] font-bold text-[#116E63]">Ucademy</p>
        <p className="mt-1 text-[14px] text-[#6B7280]">Versi 1.0.0</p>
      </div>

      <Panel>
        <h2 className="text-[16px] font-bold text-[#111827]">Apa itu Ucademy?</h2>
        <p className="mt-2 text-[13px] leading-[22px] text-[#4B5563]">
          Ucademy adalah platform kursus digital modern yang dirancang untuk
          mempermudah proses belajar antara peserta dan pengajar. Kami bertujuan
          untuk menciptakan pengalaman belajar yang terintegrasi, interaktif, dan
          mudah diakses dari mana saja.
        </p>
      </Panel>

      <Panel>
        <h2 className="text-[16px] font-bold text-[#111827]">Visi Kami</h2>
        <p className="mt-2 text-[13px] leading-[22px] text-[#4B5563]">
          Menjadi platform pendidikan digital terdepan yang mendobrak batasan
          ruang dan waktu, serta memberdayakan setiap individu untuk meraih
          potensi akademik terbaiknya.
        </p>
      </Panel>

      <p className="text-center text-[13px] text-[#9CA3AF]">
        © 2026 Ucademy. All rights reserved.
      </p>
    </div>
  );
}
