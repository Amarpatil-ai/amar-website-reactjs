import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface Expense {
  id: string;
  date: string;
  description: string;
  category?: string | null;
  type: 'credit' | 'debit';
  expenseType: 'office' | 'personal';
  amount: number;
  balance?: number | null;
  officeBalance?: number | null;
  personalBalance?: number | null;
  notes?: string | null;
}

interface PaginationInfo {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface ExpensesResponse {
  expenses: Expense[];
  summary: {
    totalCredits: number;
    totalDebits: number;
    currentBalance: number;
    officeBalance: number;
    personalBalance: number;
    count: number;
  };
  pagination?: PaginationInfo;
}

const categories = [
  'Food',
  'Transport',
  'Bills',
  'Entertainment',
  'Shopping',
  'Healthcare',
  'Education',
  'Salary',
  'Other',
];

export function ExpenseListPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<ExpensesResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [filterType, setFilterType] = useState<'all' | 'credit' | 'debit'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterExpenseType, setFilterExpenseType] = useState<'all' | 'office' | 'personal'>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterType !== 'all') params.append('type', filterType);
    if (filterCategory !== 'all') params.append('category', filterCategory);
    if (filterExpenseType !== 'all') params.append('expenseType', filterExpenseType);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('page', String(page));
    params.append('limit', String(pageSize));

    api
      .get<ExpensesResponse>(`/api/admin/expenses?${params.toString()}`)
      .then((r) => {
        if (r.success && r.data) setData(r.data);
      })
      .catch((e) => {
        console.error(e);
        toast.error(e instanceof Error ? e.message : 'Failed to load expenses');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setPage(1);
  }, [filterType, filterCategory, filterExpenseType, startDate, endDate]);

  useEffect(() => {
    load();
  }, [filterType, filterCategory, filterExpenseType, startDate, endDate, page, pageSize]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const expenses = data?.expenses || [];
  const summary = data?.summary;
  const pagination = data?.pagination;
  const showExpenseTypeFilter = user?.role === 'admin';

  const from =
    pagination && pagination.totalCount > 0
      ? (pagination.page - 1) * pagination.limit + 1
      : 0;
  const to =
    pagination && pagination.totalCount > 0
      ? Math.min(pagination.page * pagination.limit, pagination.totalCount)
      : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Expense List</h1>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Filters
        </h2>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">From date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">To date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'all' | 'credit' | 'debit')}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
            >
              <option value="all">All</option>
              <option value="credit">Credit</option>
              <option value="debit">Debit</option>
            </select>
          </div>
          {showExpenseTypeFilter && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Expense type</label>
              <select
                value={filterExpenseType}
                onChange={(e) => setFilterExpenseType(e.target.value as 'all' | 'office' | 'personal')}
                className="mt-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
              >
                <option value="all">All</option>
                <option value="office">Office</option>
                <option value="personal">Personal</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              setStartDate('');
              setEndDate('');
              setFilterType('all');
              setFilterCategory('all');
              setFilterExpenseType('all');
            }}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Summary when filtered */}
      {summary && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
            <p className="text-sm text-green-700 dark:text-green-400">Total credits</p>
            <p className="text-xl font-bold text-green-900 dark:text-green-300">
              {formatCurrency(summary.totalCredits)}
            </p>
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
            <p className="text-sm text-red-700 dark:text-red-400">Total debits</p>
            <p className="text-xl font-bold text-red-900 dark:text-red-300">
              {formatCurrency(summary.totalDebits)}
            </p>
          </div>
          <div
            className={`rounded-lg border p-4 ${
              summary.currentBalance >= 0
                ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/30'
                : 'border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-900/30'
            }`}
          >
            <p
              className={`text-sm ${
                summary.currentBalance >= 0
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              Balance
            </p>
            <p
              className={`text-xl font-bold ${
                summary.currentBalance >= 0
                  ? 'text-emerald-900 dark:text-emerald-100'
                  : 'text-rose-900 dark:text-rose-100'
              }`}
            >
              {formatCurrency(summary.currentBalance)}
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
            </div>
          ) : expenses.length === 0 ? (
            <p className="p-8 text-center text-slate-500 dark:text-slate-400">
              No expenses found. Adjust filters or add expenses from Office / Personal Expenses.
            </p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Description
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Expense type
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Category
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr
                    key={exp.id}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/30"
                  >
                    <td className="px-4 py-3 text-sm text-slate-800 dark:text-slate-200">
                      {formatDate(exp.date)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-800 dark:text-slate-200">
                      {exp.description}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          exp.expenseType === 'office'
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                            : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                        }`}
                      >
                        {exp.expenseType === 'office' ? 'Office' : 'Personal'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`font-medium ${
                          exp.type === 'credit'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {exp.type === 'credit' ? 'Credit' : 'Debit'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                      {exp.category || '—'}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium">
                      <span
                        className={
                          exp.type === 'credit'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }
                      >
                        {exp.type === 'credit' ? '+' : '-'}
                        {formatCurrency(exp.amount)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-slate-800 dark:text-slate-200">
                      {exp.balance != null
                        ? formatCurrency(exp.balance)
                        : exp.officeBalance != null
                          ? formatCurrency(exp.officeBalance)
                          : exp.personalBalance != null
                            ? formatCurrency(exp.personalBalance)
                            : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {/* Pagination */}
        {!loading && (expenses.length > 0 || (pagination && pagination.totalCount > 0)) && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {pagination ? (
                  <>
                    Showing <span className="font-medium">{from}</span> to{' '}
                    <span className="font-medium">{to}</span> of{' '}
                    <span className="font-medium">{pagination.totalCount}</span> expense
                    {pagination.totalCount !== 1 ? 's' : ''}
                  </>
                ) : (
                  `${expenses.length} expense${expenses.length !== 1 ? 's' : ''}`
                )}
              </p>
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                Per page
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-700"
                >
                  {[10, 20, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={!pagination.hasPrev}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Previous
                </button>
                <span className="px-2 text-sm text-slate-600 dark:text-slate-400">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={!pagination.hasNext}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
