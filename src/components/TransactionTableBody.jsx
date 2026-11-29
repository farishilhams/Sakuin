import { Fragment } from "react";
import { Pencil, Trash2, Inbox } from "lucide-react";
import { categoryColors } from "../utils/categoryColors";

const getDateGroup = (dateString) => {
   if (!dateString) return "Sebelumnya";
   const txDate = new Date(dateString);
   const today = new Date();

   const d1 = new Date(txDate.getFullYear(), txDate.getMonth(), txDate.getDate());
   const d0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
   const diffDays = Math.round((d0 - d1) / (1000 * 60 * 60 * 24));

   if (diffDays === 0) return "Hari ini";
   if (diffDays === 1) return "Kemarin";
   if (diffDays > 1 && diffDays <= 7) return "Pekan ini";
   return "Sebelumnya";
};

const TransactionTableBody = ({
   isLoadingTransactions,
   filteredTransactions,
   paginatedTransactions,
   itemsPerPage,
   currentPage,
   openModalForEdit,
   confirmDelete,
   transactions,
}) => {
   let lastGroup = null;

   return (
      <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]">
         {isLoadingTransactions ? (
            Array(5)
               .fill(0)
               .map((_, index) => (
                  <tr key={`skeleton-${index}`} className="animate-pulse">
                     <td className="py-3 px-3 text-center">
                        <div className="h-4 bg-[var(--color-surface-subtle)] rounded w-4 mx-auto" />
                     </td>
                     <td className="py-3 px-4">
                        <div className="h-4 bg-[var(--color-surface-subtle)] rounded w-20" />
                     </td>
                     <td className="py-3 px-4">
                        <div className="h-4 bg-[var(--color-surface-subtle)] rounded w-36" />
                     </td>
                     <td className="py-3 px-4">
                        <div className="h-5 bg-[var(--color-surface-subtle)] rounded-full w-24" />
                     </td>
                     <td className="py-3 px-4 text-right">
                        <div className="h-4 bg-[var(--color-surface-subtle)] rounded w-20 ml-auto" />
                     </td>
                     <td className="py-3 px-4 text-center">
                        <div className="h-6 bg-[var(--color-surface-subtle)] rounded-lg w-14 mx-auto" />
                     </td>
                  </tr>
               ))
         ) : filteredTransactions.length > 0 ? (
            paginatedTransactions.map((tx, index) => {
               const realIndex =
                  itemsPerPage === "all"
                     ? index + 1
                     : (currentPage - 1) * itemsPerPage + index + 1;

               const catStyle =
                  categoryColors[tx.category] ||
                  "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";

               const currentGroup = getDateGroup(tx.date);
               const showGroupHeader = currentGroup !== lastGroup;
               lastGroup = currentGroup;

               return (
                  <Fragment key={tx._id}>
                     {showGroupHeader && (
                        <tr className="bg-[var(--color-surface-subtle)]/55">
                           <td
                              colSpan="6"
                              className="py-2 px-4 text-xs font-semibold text-[var(--color-ink-muted)] border-y border-[var(--color-border)]"
                           >
                              <div className="flex items-center gap-2">
                                 <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
                                 <span>{currentGroup}</span>
                              </div>
                           </td>
                        </tr>
                     )}

                     <tr className="hover:bg-[var(--color-bg)]/70 transition-colors duration-150 text-xs sm:text-[13px]">
                        <td className="py-3 px-3 text-center text-[var(--color-ink-muted)] font-mono text-xs tabular-nums">
                           {realIndex}
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-[var(--color-ink-muted)] font-mono text-xs tabular-nums">
                           {new Date(tx.date).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                           })}
                        </td>

                        <td className="py-3 px-4 font-medium text-[var(--color-ink)]">
                           <div className="flex items-center gap-2 flex-wrap">
                              <span>{tx.name}</span>
                              {tx.wallet && (
                                 <span className="text-[11px] font-medium text-[var(--color-ink-muted)] bg-[var(--color-bg)] px-2 py-0.5 rounded-md border border-[var(--color-border)]">
                                    {tx.wallet}
                                 </span>
                              )}
                           </div>
                           {tx.notes && (
                              <span className="text-xs text-[var(--color-ink-muted)] block truncate max-w-xs mt-0.5 font-normal">
                                 {tx.notes}
                              </span>
                           )}
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                           <span
                              className={`inline-block border px-2.5 py-0.5 text-[11px] font-medium rounded-full ${catStyle}`}
                           >
                              {tx.category}
                           </span>
                        </td>

                        <td
                           className={`py-3 px-4 text-right font-semibold text-xs sm:text-sm font-mono tabular-nums whitespace-nowrap ${
                              tx.type === "income"
                                 ? "text-[var(--color-accent)]"
                                 : "text-[var(--color-ink)]"
                           }`}
                        >
                           {tx.type === "income" ? "+ " : ""}Rp{" "}
                           {Number(tx.amount).toLocaleString("id-ID")}
                        </td>

                        <td className="py-3 px-4 text-center whitespace-nowrap">
                           <div className="flex items-center justify-center gap-1">
                              <button
                                 type="button"
                                 onClick={() => openModalForEdit(tx)}
                                 className="p-2 rounded-lg text-[var(--color-ink-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] transition-colors cursor-pointer"
                                 title="Edit transaksi"
                                 aria-label={`Edit ${tx.name}`}
                              >
                                 <Pencil size={14} className="stroke-[2]" />
                              </button>
                              <button
                                 type="button"
                                 onClick={() => confirmDelete(tx)}
                                 className="p-2 rounded-lg text-[var(--color-ink-muted)] hover:text-[var(--color-danger)] hover:bg-rose-500/10 transition-colors cursor-pointer"
                                 title="Hapus transaksi"
                                 aria-label={`Hapus ${tx.name}`}
                              >
                                 <Trash2 size={14} className="stroke-[2]" />
                              </button>
                           </div>
                        </td>
                     </tr>
                  </Fragment>
               );
            })
         ) : (
            <tr>
               <td
                  colSpan="6"
                  className="py-14 px-4 text-center text-sm text-[var(--color-ink-muted)]"
               >
                  <div className="flex flex-col items-center justify-center gap-2">
                     <Inbox
                        size={28}
                        className="stroke-[1.5] text-[var(--color-ink-muted)] opacity-60"
                     />
                     <span className="font-medium">
                        {transactions.length === 0
                           ? "Belum ada transaksi yang dicatat"
                           : "Tidak ada transaksi yang cocok dengan filter"}
                     </span>
                  </div>
               </td>
            </tr>
         )}
      </tbody>
   );
};

export default TransactionTableBody;
