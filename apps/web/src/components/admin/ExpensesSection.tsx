import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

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
}

const officeCategories = [
  'Office Work',
  'Stationery',
  'Water',
  'Bill',
  'Porter',
  'Salary',
  'Other',
];

const personalCategories = [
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

interface ExpensesSectionProps {
  defaultExpenseType?: 'office' | 'personal';
}

export function ExpensesSection({ defaultExpenseType }: ExpensesSectionProps = {}) {
  const toast = useToast();
  const { confirm } = useConfirm();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const lockedExpenseType = defaultExpenseType || (user?.role === 'office_expense' ? 'office' : user?.role === 'personal_expense' ? 'personal' : undefined);
  
  const emptyForm: Partial<Expense> = {
    type: 'debit',
    expenseType: lockedExpenseType || 'office',
    date: new Date().toISOString().split('T')[0],
  };

  const [data, setData] = useState<ExpensesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Expense>>(emptyForm);
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'debit'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterExpenseType, setFilterExpenseType] = useState<'all' | 'office' | 'personal'>(
    lockedExpenseType || 'all'
  );
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Pick the right category list based on the form's selected expense type
  const formCategories =
    (form.expenseType || lockedExpenseType || 'office') === 'office'
      ? officeCategories
      : personalCategories;

  // For the filter dropdown — show union when viewing "all", or type-specific
  const filterCategories =
    filterExpenseType === 'personal' ? personalCategories : officeCategories;

  const load = () => {
    const params = new URLSearchParams();
    if (filterType !== 'all') params.append('type', filterType);
    if (filterCategory !== 'all') params.append('category', filterCategory);
    if (filterExpenseType !== 'all') params.append('expenseType', filterExpenseType);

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
    load();
  }, [filterType, filterCategory, filterExpenseType]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
    setTimeout(() => firstInputRef.current?.focus(), 50);
  };

  const openEdit = (exp: Expense) => {
    setEditing(exp);
    setForm({
      ...exp,
      date: exp.date.split('T')[0],
      expenseType: exp.expenseType || 'office',
      amount: Number(exp.amount) || 0,
      balance: exp.balance != null ? Number(exp.balance) : null,
      officeBalance: exp.officeBalance != null ? Number(exp.officeBalance) : null,
      personalBalance: exp.personalBalance != null ? Number(exp.personalBalance) : null,
    });
    setShowModal(true);
    setTimeout(() => firstInputRef.current?.focus(), 50);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    if (!form.description?.trim() || !form.amount || !form.date) {
      toast.error('Description, Amount, and Date are required');
      return;
    }
    if (!form.type) {
      toast.error('Please select Credit or Debit');
      return;
    }
    setSaving(true);
    try {
      if (!editing) {
        await api.post('/api/admin/expenses', form);
        toast.success('Expense added successfully');
      } else {
        await api.put(`/api/admin/expenses/${editing.id}`, form);
        toast.success('Expense updated successfully');
      }
      closeModal();
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({ title: 'Delete Expense', message: 'This expense will be permanently removed. This action cannot be undone.' });
    if (!ok) return;
    try {
      await api.delete(`/api/admin/expenses/${id}`);
      toast.success('Expense deleted');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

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

  if (loading) return <p className="text-slate-500">Loading...</p>;

  const expenses = data?.expenses || [];
  const summary = data?.summary || {
    totalCredits: 0,
    totalDebits: 0,
    currentBalance: 0,
    officeBalance: 0,
    personalBalance: 0,
    count: 0,
  };

  // Determine which summary cards to show based on expense type
  const showOfficeCards = !lockedExpenseType || lockedExpenseType === 'office';
  const showPersonalCards = !lockedExpenseType || lockedExpenseType === 'personal';
  const showAllCards = !lockedExpenseType; // Admin sees all

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className={`grid gap-4 ${showAllCards ? 'sm:grid-cols-2 lg:grid-cols-5' : 'sm:grid-cols-3'}`}>
        {showAllCards && (
          <>
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
              <p className="text-sm text-green-700 dark:text-green-400">Total Credits</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-300">
                {formatCurrency(summary.totalCredits)}
              </p>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
              <p className="text-sm text-red-700 dark:text-red-400">Total Debits</p>
              <p className="text-2xl font-bold text-red-900 dark:text-red-300">
                {formatCurrency(summary.totalDebits)}
              </p>
            </div>
            <div
              className={`rounded-lg border p-4 ${
                summary.currentBalance >= 0
                  ? 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20'
                  : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20'
              }`}
            >
              <p
                className={`text-sm ${
                  summary.currentBalance >= 0
                    ? 'text-blue-700 dark:text-blue-400'
                    : 'text-orange-700 dark:text-orange-400'
                }`}
              >
                Total Balance
              </p>
              <p
                className={`text-2xl font-bold ${
                  summary.currentBalance >= 0
                    ? 'text-blue-900 dark:text-blue-300'
                    : 'text-orange-900 dark:text-orange-300'
                }`}
              >
                {formatCurrency(summary.currentBalance)}
              </p>
            </div>
          </>
        )}
        
        {showOfficeCards && (
          <>
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
              <p className="text-sm text-green-700 dark:text-green-400">Office Credits</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-300">
                {formatCurrency(summary.totalCredits)}
              </p>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
              <p className="text-sm text-red-700 dark:text-red-400">Office Debits</p>
              <p className="text-2xl font-bold text-red-900 dark:text-red-300">
                {formatCurrency(summary.totalDebits)}
              </p>
            </div>
            <div
              className={`rounded-lg border p-4 ${
                summary.officeBalance >= 0
                  ? 'border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-900/20'
                  : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20'
              }`}
            >
              <p
                className={`text-sm ${
                  summary.officeBalance >= 0
                    ? 'text-purple-700 dark:text-purple-400'
                    : 'text-orange-700 dark:text-orange-400'
                }`}
              >
                Office Balance
              </p>
              <p
                className={`text-2xl font-bold ${
                  summary.officeBalance >= 0
                    ? 'text-purple-900 dark:text-purple-300'
                    : 'text-orange-900 dark:text-orange-300'
                }`}
              >
                {formatCurrency(summary.officeBalance)}
              </p>
            </div>
          </>
        )}
        
        {showPersonalCards && (
          <>
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
              <p className="text-sm text-green-700 dark:text-green-400">Personal Credits</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-300">
                {formatCurrency(summary.totalCredits)}
              </p>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
              <p className="text-sm text-red-700 dark:text-red-400">Personal Debits</p>
              <p className="text-2xl font-bold text-red-900 dark:text-red-300">
                {formatCurrency(summary.totalDebits)}
              </p>
            </div>
            <div
              className={`rounded-lg border p-4 ${
                summary.personalBalance >= 0
                  ? 'border-indigo-200 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-900/20'
                  : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20'
              }`}
            >
              <p
                className={`text-sm ${
                  summary.personalBalance >= 0
                    ? 'text-indigo-700 dark:text-indigo-400'
                    : 'text-orange-700 dark:text-orange-400'
                }`}
              >
                Personal Balance
              </p>
              <p
                className={`text-2xl font-bold ${
                  summary.personalBalance >= 0
                    ? 'text-indigo-900 dark:text-indigo-300'
                    : 'text-orange-900 dark:text-orange-300'
                }`}
              >
                {formatCurrency(summary.personalBalance)}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <div>
          <label className="block text-sm font-medium">Type</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'credit' | 'debit')}
            className="mt-1 rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          >
            <option value="all">All</option>
            <option value="credit">Credit</option>
            <option value="debit">Debit</option>
          </select>
        </div>
        {isAdmin && (
          <div>
            <label className="block text-sm font-medium">Expense Type</label>
            <select
              value={filterExpenseType}
              onChange={(e) => setFilterExpenseType(e.target.value as 'all' | 'office' | 'personal')}
              className="mt-1 rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
            >
              <option value="all">All</option>
              <option value="office">Office</option>
              <option value="personal">Personal</option>
            </select>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium">Category</label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="mt-1 rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          >
            <option value="all">All Categories</option>
            {filterCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expenses List Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Recent Expenses ({expenses.length})</h3>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Expense
        </button>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-800"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              >
                {/* Header */}
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {editing ? 'Edit Expense' : 'Add New Expense'}
                  </h3>
                  <button
                    onClick={closeModal}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Form */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Date</label>
                    <input
                      ref={firstInputRef}
                      type="date"
                      value={form.date || ''}
                      onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Credit / Debit</label>
                    <select
                      value={form.type || 'debit'}
                      onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as 'credit' | 'debit' }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    >
                      <option value="debit">Debit (Expense)</option>
                      <option value="credit">Credit (Income)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description *</label>
                    <input
                      value={form.description || ''}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="Enter description"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                    <select
                      value={form.category || ''}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value || null }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    >
                      <option value="">Select category</option>
                      {formCategories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Amount *</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={form.amount || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*\.?\d*$/.test(val)) {
                          setForm((f) => ({ ...f, amount: val === '' ? 0 : parseFloat(val) || 0 }));
                        }
                      }}
                      placeholder="0.00"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Notes (Optional)</label>
                    <textarea
                      value={form.notes || ''}
                      onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value || null }))}
                      rows={2}
                      placeholder="Additional notes..."
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    onClick={closeModal}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60"
                  >
                    {saving && (
                      <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                    )}
                    {saving ? 'Saving…' : editing ? 'Update Expense' : 'Add Expense'}
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Expenses List */}
      <div className="space-y-2">
        {expenses.length === 0 ? (
          <p className="text-slate-500">No expenses found. Click "Add Expense" to get started.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-2 text-left text-sm font-medium">Date</th>
                  <th className="px-4 py-2 text-left text-sm font-medium">Description</th>
                  <th className="px-4 py-2 text-left text-sm font-medium">Type</th>
                  <th className="px-4 py-2 text-left text-sm font-medium">Category</th>
                  <th className="px-4 py-2 text-right text-sm font-medium">Amount</th>
                  <th className="px-4 py-2 text-right text-sm font-medium">Balance</th>
                  <th className="px-4 py-2 text-center text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr
                    key={exp.id}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-2 text-sm">{formatDate(exp.date)}</td>
                    <td className="px-4 py-2 text-sm">{exp.description}</td>
                    <td className="px-4 py-2 text-sm">
                      <span
                        className={`rounded px-2 py-1 text-xs font-medium ${
                          exp.expenseType === 'office'
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                            : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                        }`}
                      >
                        {exp.expenseType === 'office' ? 'Office' : 'Personal'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <span className="rounded bg-slate-100 px-2 py-1 text-xs dark:bg-slate-700">
                        {exp.category || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right text-sm">
                      <span
                        className={`font-medium ${
                          exp.type === 'credit'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {exp.type === 'credit' ? '+' : '-'}
                        {formatCurrency(exp.amount)}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right text-sm font-medium">
                      {(() => {
                        const bal =
                          exp.expenseType === 'office'
                            ? exp.officeBalance ?? exp.balance
                            : exp.expenseType === 'personal'
                              ? exp.personalBalance ?? exp.balance
                              : exp.balance;
                        return bal !== null && bal !== undefined ? formatCurrency(Number(bal)) : '—';
                      })()}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEdit(exp)}
                          className="text-primary-600 hover:underline dark:text-primary-400"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id)}
                          className="text-red-600 hover:underline dark:text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
