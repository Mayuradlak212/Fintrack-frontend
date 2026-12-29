import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, Plus, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Layout from '../components/Layout';
import SummaryCard from '../components/SummaryCard';
import TransactionModal from '../components/TransactionModal';
import { useAppDispatch, useAppSelector } from '../store';
import { addTransaction, fetchAllTransactions, updateTransaction } from '../store/transactionSlice';
import { TransactionForm, Transaction } from '../types';
import { toast } from '../utils/toast';
import { useRouter } from 'next/router';
import { formatISTDate } from '../lib/dateUtils';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { transactions, isLoading: txLoading, isFetched } = useAppSelector((state) => state.transactions);
  const { user, isLoading } = useAppSelector((state) => state.auth);
  const hideAmounts = useAppSelector((state) => state.privacy.hideTransactionAmounts);
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoading && !user) router.push('/auth/login');
  }, [user, isLoading, router]);

  // Fetch all transactions on mount to populate the store
  useEffect(() => {
    if (user && !isFetched && !txLoading) {
      dispatch(fetchAllTransactions());
    }
  }, [user, dispatch, isFetched, txLoading]);

  // Compute summary instantly from the Redux store
  const summary = transactions.reduce((acc, t) => {
    if (t.type === 'credit') {
      acc.total_credit += t.amount;
      acc.balance += t.amount;
      acc.credit_count += 1;
    } else {
      acc.total_debit += t.amount;
      acc.balance -= t.amount;
      acc.debit_count += 1;
    }
    return acc;
  }, { total_credit: 0, total_debit: 0, balance: 0, credit_count: 0, debit_count: 0 });

  const totalCredit = summary.total_credit;
  const totalDebit = summary.total_debit;
  const balance = summary.balance;
  
  // Compute recent 5 transactions
  const recent = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const handleAdd = async (tx: TransactionForm) => {
    if (editTx) {
      await dispatch(updateTransaction({ id: editTx.id, tx })).unwrap();
      toast.success('Transaction updated!');
    } else {
      await dispatch(addTransaction(tx)).unwrap();
      toast.success('Transaction added!');
    }
    setEditTx(null);
  };

  const handleEdit = (tx: Transaction) => {
    setEditTx(tx);
    setModalOpen(true);
  };


  if (isLoading || !user) return null;

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl sm:text-3xl font-extrabold text-txt-primary tracking-tight"
          >
            Good {getGreeting()}, <span className="bg-gradient-to-r from-accent-light to-credit-light bg-clip-text text-transparent">{user.name.split(' ')[0]}</span> 👋
          </motion.h1>
          <p className="text-sm text-txt-muted mt-1">Here&apos;s your financial overview</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-accent to-accent-light shadow-[0_4px_16px_rgba(124,58,237,0.4)] hover:shadow-[0_6px_22px_rgba(124,58,237,0.5)] transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus size={15} /> Add Transaction
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <SummaryCard title="Balance" amount={balance} icon={Wallet} color="accent" delay={0} subtitle="Net total" />
        <SummaryCard title="Total Credit" amount={totalCredit} icon={TrendingUp} color="credit" delay={0.07} subtitle={`${summary.credit_count} transaction${summary.credit_count !== 1 ? 's' : ''}`} />
        <SummaryCard title="Total Debit" amount={totalDebit} icon={TrendingDown} color="debit" delay={0.14} subtitle={`${summary.debit_count} transaction${summary.debit_count !== 1 ? 's' : ''}`} />
      </div>

      {/* Cash flow ratio bar */}
      {(totalCredit > 0 || totalDebit > 0) && (() => {
        const flowTotal = totalCredit + totalDebit;
        const creditPct = Math.round((totalCredit / flowTotal) * 100);
        const debitPct = 100 - creditPct;
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.35 }}
            className="bg-bg-card border border-white/[0.07] rounded-2xl px-5 py-4 mb-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
              <span className="font-semibold text-txt-secondary">Cash Flow Split</span>
              <div className="flex items-center gap-4 tabular-nums">
                <span className="flex items-center gap-1.5 text-credit-light font-semibold">
                  <span className="w-2 h-2 rounded-full bg-credit-light" />
                  Income {creditPct}%
                </span>
                <span className="flex items-center gap-1.5 text-debit-light font-semibold">
                  <span className="w-2 h-2 rounded-full bg-debit-light" />
                  Expenses {debitPct}%
                </span>
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${creditPct}%` }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.22 }}
                className="h-full bg-gradient-to-r from-credit to-credit-light"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${debitPct}%` }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.28 }}
                className="h-full bg-gradient-to-r from-debit to-debit-light"
              />
            </div>
          </motion.div>
        );
      })()}

      {/* Recent transactions */}
      <div className="bg-bg-card border border-white/[0.07] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07] bg-white/[0.015]">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-txt-primary">Recent Transactions</h2>
            {recent.length > 0 && (
              <span className="text-[10px] font-semibold text-txt-muted bg-white/[0.05] px-2 py-0.5 rounded-full">
                Last {recent.length}
              </span>
            )}
          </div>
          <Link href="/transactions" className="flex items-center gap-1 text-xs text-accent-light hover:text-accent transition-colors no-underline font-medium">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        <div className="divide-y divide-white/[0.04]">
          {txLoading && transactions.length === 0 ? (
            <div className="divide-y divide-white/[0.04]">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-4 gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-9 h-9 rounded-xl bg-white/[0.06] animate-pulse shrink-0" />
                    <div className="flex flex-col gap-2 flex-1 max-w-[220px]">
                      <div className="h-3.5 rounded bg-white/[0.06] animate-pulse w-3/4" />
                      <div className="h-2.5 rounded bg-white/[0.04] animate-pulse w-1/2" />
                    </div>
                  </div>
                  <div className="h-4 w-20 rounded bg-white/[0.06] animate-pulse" />
                </div>
              ))}
              <span className="sr-only">Loading transactions...</span>
            </div>
          ) : recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-2.5">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-1">
                <Wallet size={22} className="text-accent-light" />
              </div>
              <p className="text-sm font-medium text-txt-secondary">No transactions yet</p>
              <p className="text-xs text-txt-muted">Add your first income or expense to start tracking</p>
              <button
                onClick={() => setModalOpen(true)}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-accent to-accent-light shadow-[0_4px_14px_rgba(124,58,237,0.35)] hover:shadow-[0_6px_18px_rgba(124,58,237,0.45)] transition-all cursor-pointer"
              >
                <Plus size={13} /> Add transaction
              </button>
            </div>
          ) : (
            recent.map((tx, i) => {
              const isCredit = tx.type === 'credit';
              const fmt = hideAmounts
                ? '••••••'
                : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(tx.amount);
              const date = formatISTDate(tx.date);
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-white/[0.025] transition-colors cursor-pointer group"
                  onClick={() => handleEdit(tx)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${isCredit ? 'bg-emerald-500/15 border-emerald-500/20' : 'bg-red-500/15 border-red-500/20'}`}>
                      {isCredit ? <TrendingUp size={15} className="text-credit-light" /> : <TrendingDown size={15} className="text-debit-light" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-txt-primary truncate group-hover:text-accent-light transition-colors">{tx.description}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="inline-flex px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-[10px] font-medium text-txt-secondary">
                          {tx.category}
                        </span>
                        <span className="text-xs text-txt-muted">{date}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-sm font-bold tabular-nums ${isCredit ? 'text-credit-light' : 'text-debit-light'}`}>
                      {isCredit ? '+' : '-'}{fmt}
                    </span>
                    <ArrowUpRight size={13} className="text-txt-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      <TransactionModal 
        open={modalOpen} 
        onClose={() => { setModalOpen(false); setEditTx(null); }} 
        onSave={handleAdd} 
        initial={editTx}
      />
    </Layout>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}
