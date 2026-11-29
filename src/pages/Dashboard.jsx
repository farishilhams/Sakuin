import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import TransactionTable from "../components/TransactionTable";
import BudgetEditor from "../components/BudgetEditor";
import HistoryModal from "../components/HistoryModal";
import MonthlyIncomeCard from "../components/MonthlyIncomeCard";
import HistoryButtons from "../components/HistoryButtons";
import SpendingInsightPanel from "../components/SpendingInsightPanel";
import api from "../utils/api";
import WelcomeMessage from "../components/WelcomeMessage";
import toast from "react-hot-toast";
import StatsCardKeuangan from "../components/StatsCardKeuangan";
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
   const { user } = useContext(AuthContext);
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
   const [totalIncomeRealtime, setTotalIncomeRealtime] = useState(
      () => computeMonthlyMetrics(getCache("dashboard", userId)?.transactions || []).incomeTotal
   );

   const handleHistoryDeleted = () => {
      setTimeout(() => {
         setHistoryUpdateCounter((prev) => prev + 1);
      }, 0);
   };

   const hasUser = Boolean(user);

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

   useEffect(() => {
      if (!isLoading && userId) {
         setCache("dashboard", userId, {
            transactions,
            budgets,
            monthlyIncome,
         });
      }
   }, [transactions, budgets, monthlyIncome, isLoading, userId]);

   useEffect(() => {
      const { spending, incomeTotal } = computeMonthlyMetrics(transactions);
      setActualSpending(spending);
      setTotalIncomeRealtime(incomeTotal);
   }, [transactions]);

   if (!user) {
      return (
         <div className="min-h-[70dvh] w-full flex flex-col items-center justify-center py-20 text-[var(--color-ink-muted)]">
            <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs font-medium">Memuat data akun...</span>
         </div>
      );
   }

   return (
      <div className="flex-1 w-full bg-transparent">
         <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-7">
            <WelcomeMessage user={user} transactions={transactions} />

            <StatsCardKeuangan
               budgets={budgets}
               actualSpending={actualSpending}
               monthlyIncome={monthlyIncome}
               totalIncomeRealtime={totalIncomeRealtime}
               isLoading={isLoading}
            />

            <SpendingInsightPanel
               transactions={transactions}
               isLoading={isLoading}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               <MonthlyIncomeCard
                  monthlyIncome={monthlyIncome}
                  setMonthlyIncome={setMonthlyIncome}
               />

               <BudgetEditor
                  budgets={budgets}
                  setBudgets={setBudgets}
                  actualSpending={actualSpending}
                  monthlyIncome={monthlyIncome}
                  isLoadingEditor={isLoading}
               />
            </div>

            <HistoryButtons
               onOpenHistoryModal={() => setShowHistoryModal(true)}
               isLoadingPengeluaran={isLoadingPengeluaran}
               setIsLoadingPengeluaran={setIsLoadingPengeluaran}
               historyUpdated={historyUpdateCounter}
            />

            <TransactionTable
               isLoadingTransactions={isLoading}
               transactions={transactions}
               setTransactions={setTransactions}
            />
         </main>

         {showHistoryModal && (
            <HistoryModal
               onClose={() => setShowHistoryModal(false)}
               onDelete={handleHistoryDeleted}
            />
         )}
      </div>
   );
};

export default Dashboard;
