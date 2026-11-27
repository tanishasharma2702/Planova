import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getEventById, getExpensesByEvent, addExpense, deleteExpense, updateExpense } from '../services/dataService';
import { PlanovaEvent, ExpenseItem, ExpenseCategory } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import {
  PieChart as PieChartIcon,
  IndianRupee,
  Plus,
  Trash2,
  Edit2,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const EventBudgetPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [event, setEvent] = useState<PlanovaEvent | null>(null);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Expense Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'venue' as ExpenseCategory,
    estimatedCost: 0,
    actualCost: 0,
    isPaid: false,
    notes: '',
  });

  const loadData = async () => {
    if (!eventId || !user) return;
    setLoading(true);
    try {
      const ev = await getEventById(eventId, user.uid);
      setEvent(ev);
      const exps = await getExpensesByEvent(eventId, user.uid);
      setExpenses(exps);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId, user]);

  // Real calculations
  const totalBudget = event?.totalBudget || 0;
  const totalEstimated = expenses.reduce((s, x) => s + (x.estimatedCost || 0), 0);
  const totalActual = expenses.reduce((s, x) => s + (x.actualCost || 0), 0);
  const remainingBudget = totalBudget - totalActual;

  // Chart data
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((x) => {
    categoryTotals[x.category] = (categoryTotals[x.category] || 0) + (x.actualCost || x.estimatedCost || 0);
  });

  const chartColors = ['#724319', '#D88180', '#CAD182', '#EAA13A', '#F7B1B0', '#9E663B', '#5A3414', '#AA4E4D'];

  const chartData = Object.entries(categoryTotals).map(([cat, val]) => ({
    name: cat.toUpperCase(),
    value: val,
  }));

  const handleOpenAdd = () => {
    setEditingExpense(null);
    setFormData({
      title: '',
      category: 'venue',
      estimatedCost: 0,
      actualCost: 0,
      isPaid: false,
      notes: '',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (item: ExpenseItem) => {
    setEditingExpense(item);
    setFormData({
      title: item.title,
      category: item.category,
      estimatedCost: item.estimatedCost,
      actualCost: item.actualCost,
      isPaid: item.isPaid,
      notes: item.notes || '',
    });
    setIsAddModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !user) return;

    if (editingExpense) {
      await updateExpense(editingExpense.id, {
        title: formData.title,
        category: formData.category,
        estimatedCost: Number(formData.estimatedCost),
        actualCost: Number(formData.actualCost),
        isPaid: formData.isPaid,
        notes: formData.notes,
      });
    } else {
      await addExpense({
        eventId,
        userId: user.uid,
        title: formData.title,
        category: formData.category,
        estimatedCost: Number(formData.estimatedCost),
        actualCost: Number(formData.actualCost),
        isPaid: formData.isPaid,
        notes: formData.notes,
        date: new Date().toISOString(),
      });
    }
    setIsAddModalOpen(false);
    loadData();
  };

  const handleDeleteExpense = async (id: string) => {
    await deleteExpense(id);
    loadData();
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-planova-cream-300 dark:border-planova-dark-border pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-card hover:bg-planova-cream-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-planova-brown dark:text-planova-dark-text" />
            </button>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-planova-rose block">
                Smart Budget Manager
              </span>
              <h1 className="text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {event?.name || 'Event Budget'}
              </h1>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAdd}
            leftIcon={<Plus className="w-4 h-4" />}
            className="shadow-rose-glow text-xs"
          >
            Add New Expense
          </Button>
        </div>

        {/* Financial KPI Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Total Budget
            </span>
            <span className="text-xl sm:text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mt-1 block">
              ₹{totalBudget.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Estimated Total
            </span>
            <span className="text-xl sm:text-2xl font-display font-bold text-planova-rose mt-1 block">
              ₹{totalEstimated.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Actual Paid / Incurred
            </span>
            <span className="text-xl sm:text-2xl font-display font-bold text-planova-olive mt-1 block">
              ₹{totalActual.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-planova-cream-100 dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/70 dark:text-planova-dark-muted block">
              Remaining Balance
            </span>
            <span className={`text-xl sm:text-2xl font-display font-bold mt-1 block ${remainingBudget >= 0 ? 'text-planova-brown dark:text-planova-cream-100' : 'text-rose-600'}`}>
              ₹{remainingBudget.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Chart & Expense List Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chart Section */}
          <div className="lg:col-span-5">
            <Card variant="default" className="p-6 dark:bg-planova-dark-card dark:border-planova-dark-border">
              <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-4 flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-planova-rose" />
                <span>Expense Category Distribution</span>
              </h3>

              {chartData.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {chartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => `₹${Number(value || 0).toLocaleString('en-IN')}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-xs text-center py-12 text-planova-brown/60">
                  No expense records added yet. Add an item to visualize distribution.
                </p>
              )}
            </Card>
          </div>

          {/* Detailed Itemized Expense Table */}
          <div className="lg:col-span-7">
            <Card variant="default" className="p-0 overflow-hidden dark:bg-planova-dark-card dark:border-planova-dark-border">
              <div className="p-4 bg-planova-cream-100/60 dark:bg-planova-dark-surface border-b border-planova-cream-200 dark:border-planova-dark-border flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                  Itemized Expenses ({expenses.length})
                </span>
              </div>

              {expenses.length === 0 ? (
                <div className="p-8 text-center text-xs text-planova-brown/60">
                  No expenses saved for this event. Click "Add New Expense" to track costs.
                </div>
              ) : (
                <div className="divide-y divide-planova-cream-200 dark:divide-planova-dark-border max-h-[460px] overflow-y-auto">
                  {expenses.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-planova-cream-50/50 dark:hover:bg-planova-dark-surface transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text">
                            {item.title}
                          </span>
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-planova-cream-200 dark:bg-planova-dark-surface text-planova-brown">
                            {item.category}
                          </span>
                          {item.isPaid && (
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                              Paid
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-planova-brown/70 dark:text-planova-dark-muted mt-1">
                          <span>Est: ₹{item.estimatedCost.toLocaleString('en-IN')}</span>
                          <span>•</span>
                          <span className="font-semibold text-planova-rose">
                            Act: ₹{item.actualCost.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 rounded-lg text-planova-brown/60 hover:text-planova-brown hover:bg-planova-cream-100"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteExpense(item.id)}
                          className="p-1.5 rounded-lg text-rose-500/70 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Add / Edit Expense Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingExpense ? 'Edit Expense Item' : 'Add Expense Item'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Expense Title / Item</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Mandap Floral Decorator"
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            >
              <option value="venue">Venue & Logistics</option>
              <option value="decor">Decoration & Flowers</option>
              <option value="catering">Food & Catering</option>
              <option value="photography">Photography & Cinematography</option>
              <option value="entertainment">DJ & Entertainment</option>
              <option value="transport">Transportation</option>
              <option value="invitations">Invitations & Stationery</option>
              <option value="misc">Miscellaneous</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Estimated Cost (₹)</label>
              <input
                type="number"
                value={formData.estimatedCost}
                onChange={(e) => setFormData({ ...formData, estimatedCost: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Actual Paid (₹)</label>
              <input
                type="number"
                value={formData.actualCost}
                onChange={(e) => setFormData({ ...formData, actualCost: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isPaid}
              onChange={(e) => setFormData({ ...formData, isPaid: e.target.checked })}
              className="w-4 h-4 rounded text-planova-rose"
            />
            <span>Payment Settled (Fully Paid)</span>
          </label>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
