import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen } from "lucide-react";

const GUIDE_ITEMS = [
   {
      title: "Atur plafon & alokasi anggaran",
      desc: "Isi pemasukan bulanan lalu bagi habis ke enam pos kategori agar total alokasi seimbang.",
   },
   {
      title: "Pindai struk & bukti QRIS",
      desc: "Gunakan tombol Pindai Struk untuk membaca nominal, tanggal, dan nama merchant otomatis.",
   },
   {
      title: "Pantau transaksi real-time",
      desc: "Setiap pengeluaran dan pemasukan langsung memperbarui sisa saldo serta grafik kategori.",
   },
   {
      title: "Arsip akhir bulan & wishlist",
      desc: "Rekap buku pengeluaran bulanan dan kelola target barang impian di tab Wishlist.",
   },
];

export default function TipsPenggunaanAtDashboard() {
   const [isOpen, setIsOpen] = useState(false);

   return (
      <div className="w-full">
         <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
            className="btn-tactile min-h-[40px] w-full text-xs sm:text-[13px] font-medium py-2.5 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-ink)] flex items-center justify-between cursor-pointer"
         >
            <span className="flex items-center gap-2">
               <BookOpen size={15} className="text-[var(--color-accent)] stroke-[2]" />
               <span>Panduan ringkas pengelolaan Sakuin</span>
            </span>
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
         </button>

         {isOpen && (
            <div className="mt-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 divide-y divide-[var(--color-border)]">
               {GUIDE_ITEMS.map((item) => (
                  <div
                     key={item.title}
                     className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5"
                  >
                     <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] mt-1.5 shrink-0" />
                     <div>
                        <h4 className="text-xs font-semibold text-[var(--color-ink)]">
                           {item.title}
                        </h4>
                        <p className="text-xs text-[var(--color-ink-muted)] mt-0.5 leading-relaxed">
                           {item.desc}
                        </p>
                     </div>
                  </div>
               ))}
            </div>
         )}
      </div>
   );
}
