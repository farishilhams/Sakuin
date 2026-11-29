import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import TransactionTable from "../components/TransactionTable";
import BudgetEditor from "../components/BudgetEditor";
import HistoryModal from "../components/HistoryModal";
import MonthlyIncomeCard from "../components/MonthlyIncomeCard";
import HistoryButtons from "../components/HistoryButtons";
import api from "../utils/api";
import Header from "../components/Header";
import WelcomeMessage from "../components/WelcomeMessage";
import toast from "react-hot-toast";
import StatsCardKeuangan from "../components/StatsCardKeuangan";
import { setupScrollReveal } from "../utils/gsapAnimations";
import { getCache, setCache, getStoredUserId } from "../utils/cacheHelper";

const EMPTY_SPENDING = {
   Makanan: 0,
   Transportasi: 0,
   Hiburan: 0,
   Kesehatan: 0,
   Pendidikan: 0,
   "Kebutuhan Pribadi": 0,
};

function computeMonthlyMetrics(txList = []) {
   if (!Array.isArray(txList) || txList.length === 0) {
      return { spending: { ...EMPTY_SPENDING }, incomeTotal: 0 };
   }

   const spending = { ...EMPTY_SPENDING };
   const now = new Date();
   const currentMonth = now.getMonth();
   const currentYear = now.getFullYear();

   const currentMonthTransactions = txList.filter((tx) => {
      const txDate = new Date(tx.date);
      return (
         txDate.getMonth() === currentMonth &&
         txDate.getFullYear() === currentYear
      );
   });

   currentMonthTransactions
      .filter((tx) => tx.type !== "income")
      .forEach((tx) => {
         if (spending[tx.category] !== undefined) {
            spending[tx.category] += tx.amount || 0;
         } else {
            spending[tx.category] = (spending[tx.category] || 0) + (tx.amount || 0);
         }
      });

   const incomeTotal = currentMonthTransactions
      .filter((tx) => tx.type === "income")
      .reduce((sum, tx) => sum + (tx.amount || 0), 0);

   return { spending, incomeTotal };
}

const Dashboard = () => {
   const { user, logout } = useContext(AuthContext);
   const mainRef = useRef(null);
   const userId = user?._id || user?.id || getStoredUserId();

   const [transactions, setTransactions] = useState(
      () => getCache("dashboard", userId)?.transactions || []
   );
   const [budgets, setBudgets] = useState(
      () => getCache("dashboard", userId)?.budgets || []
   );
   const [monthlyIncome, setMonthlyIncome] = useState(
      () => getCache("dashboard", userId)?.monthlyIncome ?? null
   );
   const [isLoadingPengeluaran, setIsLoadingPengeluaran] = useState(false);
   const [isLoading, setIsLoading] = useState(() => !getCache("dashboard", userId));

   const [historyUpdateCounter, setHistoryUpdateCounter] = useState(0);
   const [showHistoryModal, setShowHistoryModal] = useState(false);

   useEffect(() => {
      const handleTxCreated = (e) => {
         const newTx = e.detail;
         if (newTx) {
            setTransactions((prev) => [newTx, ...prev]);
         }
      };

      const handleTxDeleted = (e) => {
         const deletedId = e.detail;
         if (deletedId) {
            setTransactions((prev) => prev.filter((tx) => tx._id !== deletedId));
         }
      };

      const handleHistoryUpdated = () => {
         setHistoryUpdateCounter((prev) => prev + 1);
      };

      const handleOpenHistory = () => {
         setShowHistoryModal(true);
      };

      window.addEventListener("sakuin:transaction-created", handleTxCreated);
      window.addEventListener("sakuin:transaction-deleted", handleTxDeleted);
      window.addEventListener("sakuin:history-updated", handleHistoryUpdated);
      window.addEventListener("sakuin:open-history", handleOpenHistory);

      return () => {
         window.removeEventListener("sakuin:transaction-created", handleTxCreated);
         window.removeEventListener("sakuin:transaction-deleted", handleTxDeleted);
         window.removeEventListener("sakuin:history-updated", handleHistoryUpdated);
         window.removeEventListener("sakuin:open-history", handleOpenHistory);
      };
   }, []);

   const [actualSpending, setActualSpending] = useState(
      () => computeMonthlyMetrics(getCache("dashboard", userId)?.transactions || []).spending
   );
   // Total pemasukan real-time dari transaksi Quick Add bertipe "income" bulan berjalan
   const [totalIncomeRealtime, setTotalIncomeRealtime] = useState(
      () => computeMonthlyMetrics(getCache("dashboard", userId)?.transactions || []).incomeTotal
   );

   useEffect(() => {
      if (isLoading || !user) return;
      return setupScrollReveal(mainRef.current, "[data-gsap-reveal]", {
         y: 22,
         duration: 0.55,
         stagger: 0.08,
         start: "top 92%",
      });
   }, [isLoading, user]);

   const handleHistoryDeleted = () => {
      setTimeout(() => {
         setHistoryUpdateCounter((prev) => prev + 1);
      }, 0);
   };

   const effectiveUser = user;
   const hasUser = Boolean(effectiveUser);

   // Fetch data safely (stale-while-revalidate: langsung tampil jika ada cache, lalu sinkron di background)
   useEffect(() => {
      let isMounted = true;
      const fetchData = async () => {
         const hasCache = Boolean(getCache("dashboard", userId));
         try {
            if (!hasCache) {
               setIsLoading(true);
            }
            const [txRes, budgetRes, incomeRes] = await Promise.all([
               api.get("/transactions"),
               api.get("/budgets"),
               api.get("/pemasukan"),
            ]);
            if (isMounted) {
               const nextTransactions = Array.isArray(txRes.data) ? txRes.data : [];
               const nextBudgets = Array.isArray(budgetRes.data) ? budgetRes.data : [];
               const incomes = Array.isArray(incomeRes.data) ? incomeRes.data : [];
               const now = new Date();
               const nextMonthlyIncome =
                  incomes.find(
                     (item) =>
                        item.month === now.getMonth() + 1 &&
                        item.year === now.getFullYear()
                  ) ||
                  incomes[0] ||
                  null;

               setTransactions(nextTransactions);
               setBudgets(nextBudgets);
               setMonthlyIncome(nextMonthlyIncome);
               setCache("dashboard", userId, {
                  transactions: nextTransactions,
                  budgets: nextBudgets,
                  monthlyIncome: nextMonthlyIncome,
               });
            }
         } catch (error) {
            console.error("Error fetching data", error);
            if (
               isMounted &&
               !hasCache &&
               !error?.isAuthError &&
               error?.response?.status !== 401 &&
               error?.response?.status !== 403
            ) {
               toast.error("Gagal memuat data keuangan");
            }
         } finally {
            if (isMounted) {
               setIsLoading(false);
            }
         }
      };

      if (hasUser) {
         fetchData();
      }

      return () => {
         isMounted = false;
      };
   }, [userId, hasUser]);

   // Sinkronkan cache lokal setiap kali transactions, budgets, atau monthlyIncome berubah setelah muat awal
   useEffect(() => {
      if (!isLoading && userId) {
         setCache("dashboard", userId, {
            transactions,
            budgets,
            monthlyIncome,
         });
      }
   }, [transactions, budgets, monthlyIncome, isLoading, userId]);

   // Hitung total pengeluaran aktual per kategori & total pemasukan real-time
   useEffect(() => {
      const { spending, incomeTotal } = computeMonthlyMetrics(transactions);
      setActualSpending(spending);
      setTotalIncomeRealtime(incomeTotal);
   }, [transactions]);

   if (!effectiveUser) {
      return (
         <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-transparent py-20 text-[var(--color-ink-muted)]">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs font-medium">Memuat data akun...</span>
         </div>
      );
   }

   return (
      <div className="min-h-[100dvh] w-full bg-transparent flex flex-col justify-between pb-32 md:pb-8">
         <div>
            <Header
               logout={logout}
               onTransactionSaved={(newTx) => {
                  if (newTx) {
                     setTransactions((prev) => [newTx, ...prev]);
                  }
               }}
            />

            <main ref={mainRef} className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
               {/* Welcome Banner */}
               <WelcomeMessage user={effectiveUser} />

               {/* Stats Cards (#1, #2, #3) */}
               <StatsCardKeuangan
                  budgets={budgets}
                  actualSpending={actualSpending}
                  monthlyIncome={monthlyIncome}
                  totalIncomeRealtime={totalIncomeRealtime}
                  isLoading={isLoading}
               />

               {/* Pemasukan & Budget Grid */}
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                  <div data-gsap-reveal>
                     <MonthlyIncomeCard
                        monthlyIncome={monthlyIncome}
                        setMonthlyIncome={setMonthlyIncome}
                     />
                  </div>

                  <div data-gsap-reveal>
                     <BudgetEditor
                        budgets={budgets}
                        setBudgets={setBudgets}
                        actualSpending={actualSpending}
                        monthlyIncome={monthlyIncome}
                        isLoadingEditor={isLoading}
                     />
                  </div>
               </div>

               {/* History Archive Action Strip */}
               <div data-gsap-reveal>
                  <HistoryButtons
                     onOpenHistoryModal={() => setShowHistoryModal(true)}
                     isLoadingPengeluaran={isLoadingPengeluaran}
                     setIsLoadingPengeluaran={setIsLoadingPengeluaran}
                     historyUpdated={historyUpdateCounter}
                  />
               </div>

               {/* Transaction Journal Table */}
               <div data-gsap-reveal>
                  <TransactionTable
                     isLoadingTransactions={isLoading}
                     transactions={transactions}
                     setTransactions={setTransactions}
                  />
               </div>
            </main>
         </div>

         {/* History Modal */}
         {showHistoryModal && (
            <HistoryModal
               onClose={() => setShowHistoryModal(false)}
               onDelete={handleHistoryDeleted}
            />
         )}



         {/* Footer */}
         <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-5 mt-12 mb-0 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
               <div className="flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                  <span>Sakuin — Kelola Uang Saku & Anggaran Cerdas</span>
               </div>
               <div className="text-[11px]">
                  © {new Date().getFullYear()} Sakuin. Hak Cipta Dilindungi.
               </div>
            </div>
         </footer>
      </div>
   );
};

export default Dashboard;
