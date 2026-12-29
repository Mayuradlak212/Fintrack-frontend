import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, PieChart, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { useAppSelector, useAppDispatch } from '../store';
import { fetchSummary } from '../store/transactionSlice';
import { Category } from '../types';

const CATEGORY_COLORS: Record<Category | string, string> = {
  'Food & Dining': '#f59e0b',
  'Transport': '#3b82f6',
  'Shopping': '#a855f7',
  'Entertainment': '#ec4899',
  'Healthcare': '#14b8a6',
  'Housing': '#f97316',
  'Salary': '#10b981',
  'Investment': '#6366f1',
  'Transfer': '#94a3b8',
  'Other': '#64748b',
};

export default function AnalyticsPage() {
  const dispatch = useAppDispatch();
  const { summary, isLoading } = useAppSelector((state) => state.transactions);
  const { user } = useAppSelector((state) => state.auth);
  const privacyMode = useAppSelector((state) => state.privacy.privacyMode);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    } else if (!summary && !isLoading) {
      dispatch(fetchSummary());
    }
  }, [user, router, dispatch, summary, isLoading]);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  const masked = (n: number) => (privacyMode ? '******' : fmt(n));

  if (!user) return null;

  if (isLoading && !summary) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-32 gap-3">
          <Loader2 className="w-8 h-8 text-accent animate-spin" />
          <p className="text-sm text-txt-muted">Loading analytics...</p>
        </div>
      </Layout>
    );
  }

  if (!summary) return null;

  const { total_credit, total_debit, balance, count, monthly, categories } = summary;

  const maxMonthly = Math.max(...monthly.flatMap(d => [d.credit, d.debit]), 1);
  const maxCat = categories.length > 0 ? categories[0].amount : 1;
  const totalCatAmount = categories.reduce((acc, c) => acc + c.amount, 0) || 1;
  const topCategories = categories.slice(0, 8);

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-txt-primary tracking-tight">Analytics</h1>
        <p className="text-sm text-txt-muted mt-0.5">Insights from your {count} transaction{count !== 1 ? 's' : ''}</p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Net Balance', val: balance, cls: 'text-accent-light', iconBg: 'bg-accent/15 border-accent/25 text-accent-light', icon: BarChart2 },
          { label: 'Total Income', val: total_credit, cls: 'text-credit-light', iconBg: 'bg-emerald-500/15 border-emerald-500/20 text-credit-light', icon: TrendingUp },
          { label: 'Total Expenses', val: total_debit, cls: 'text-debit-light', iconBg: 'bg-red-500/15 border-red-500/20 text-debit-light', icon: TrendingDown },
        ].map(({ label, val, cls, iconBg, icon: Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -3, transition: { duration: 0.18 } }}
            className="bg-bg-card border border-white/[0.07] hover:border-white/[0.14] rounded-2xl p-5 transition-colors flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-txt-muted uppercase tracking-widest mb-2">{label}</p>
              <p className={`text-2xl font-extrabold tracking-tight tabular-nums truncate ${cls}`}>
                {privacyMode ? '••••••' : fmt(val)}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon size={18} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Monthly bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-bg-card border border-white/[0.07] rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="text-sm font-bold text-txt-primary">Monthly Overview</h2>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[11px] text-txt-muted"><span className="w-2.5 h-2.5 rounded-sm bg-credit-light" /> Income</span>
              <span className="flex items-center gap-1.5 text-[11px] text-txt-muted"><span className="w-2.5 h-2.5 rounded-sm bg-debit-light" /> Expenses</span>
            </div>
          </div>
          {monthly.length === 0 ? (
            <p className="text-txt-muted text-sm text-center py-12">Not enough data yet</p>
          ) : (
            <div className="flex items-end gap-3 h-52 overflow-x-auto pb-1">
              {monthly.map((data) => (
                <div key={data.month} className="flex flex-col items-center gap-2 min-w-[52px] flex-1 group">
                  <div className="flex items-end gap-1 h-40 w-full border-b border-white/[0.05] pb-1">
                    {/* Credit bar */}
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(data.credit / maxMonthly) * 100}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="flex-1 bg-gradient-to-t from-credit to-credit-light rounded-t-lg min-h-[2px] opacity-90 group-hover:opacity-100 transition-opacity"
                      title={`Income: ${masked(data.credit)}`}
                    />
                    {/* Debit bar */}
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(data.debit / maxMonthly) * 100}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
                      className="flex-1 bg-gradient-to-t from-debit to-debit-light rounded-t-lg min-h-[2px] opacity-90 group-hover:opacity-100 transition-opacity"
                      title={`Expenses: ${masked(data.debit)}`}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-txt-muted group-hover:text-txt-secondary text-center whitespace-nowrap transition-colors">{data.month}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Category breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-bg-card border border-white/[0.07] rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <PieChart size={15} className="text-txt-muted" />
              <h2 className="text-sm font-bold text-txt-primary">Spending by Category</h2>
            </div>
            {topCategories.length > 0 && (
              <span className="text-[11px] text-txt-muted">Top {topCategories.length}</span>
            )}
          </div>
          {topCategories.length === 0 ? (
            <p className="text-txt-muted text-sm text-center py-12">No expenses recorded yet</p>
          ) : (
            <div className="flex flex-col gap-3.5">
              {topCategories.map((cat, i) => {
                const pct = (cat.amount / maxCat) * 100;
                const share = Math.round((cat.amount / totalCatAmount) * 100);
                const color = CATEGORY_COLORS[cat.category] || CATEGORY_COLORS['Other'];
                return (
                  <motion.div
                    key={cat.category}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                      <span className="flex items-center gap-2 text-txt-secondary font-medium truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                        <span className="truncate">{cat.category}</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0 tabular-nums">
                        {!privacyMode && (
                          <span className="text-[10px] text-txt-muted">{share}%</span>
                        )}
                        <span className="text-txt-primary font-semibold">{masked(cat.amount)}</span>
                      </span>
                    </div>
                    <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut', delay: 0.3 + i * 0.05 }}
                        className="h-full rounded-full"
                        style={{ background: color }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}
