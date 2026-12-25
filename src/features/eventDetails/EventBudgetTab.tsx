import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IndianRupee,
  Plus,
  Trash2,
  Edit2,
  AlertTriangle,
  CheckCircle,
  PieChart as PieChartIcon,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Filter,
  DollarSign,
  Info,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { PlanovaEvent, ExpenseItem, ExpenseCategory } from '../../types';
import { addExpense, updateExpense, deleteExpense, updateEvent } from '../../services/dataService';
import { generateBudgetOptimizationReport, BudgetOptimizationReport } from '../../services/geminiService';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

interface EventBudgetTabProps {
  event: PlanovaEvent;
  expenses: ExpenseItem[];
  onRefresh: () => void;
}

const CATEGORIES: { key: ExpenseCategory; labelEn: string; labelHi: string }[] = [
  { key: 'Venue', labelEn: 'Venue', labelHi: 'स्थान / वेन्यू' },
  { key: 'Decoration', labelEn: 'Decoration', labelHi: 'सजावट / डेकोर' },
  { key: 'Catering', labelEn: 'Catering', labelHi: 'खान-पान / कैटरिंग' },
  { key: 'Photography', labelEn: 'Photography & Video', labelHi: 'फोटोग्राफी व वीडियोग्राफी' },
  { key: 'Entertainment', labelEn: 'Entertainment & DJ', labelHi: 'मनोरंजन व डीजे' },
  { key: 'Transportation', labelEn: 'Transportation', labelHi: 'परिवहन व गाड़ियां' },
  { key: 'Shopping', labelEn: 'Shopping & Gifts', labelHi: 'खरीदारी व उपहार' },
  { key: 'Other', labelEn: 'Other / Misc', labelHi: 'अन्य / विविध' },
];

const CHART_COLORS = ['#724319', '#D88180', '#CAD182', '#EAA13A', '#F7B1B0', '#9E663B', '#5A3414', '#3E5C3B'];

export const EventBudgetTab: React.FC<EventBudgetTabProps> = ({ event, expenses, onRefresh }) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');

  // Modals
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Venue' as ExpenseCategory,
    estimatedCost: 0,
    actualCost: 0,
    isPaid: false,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  // Edit Total Budget Modal
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [newTotalBudget, setNewTotalBudget] = useState(event.totalBudget || 0);

  // AI Report Modal
  const [isAiReportModalOpen, setIsAiReportModalOpen] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [aiReport, setAiReport] = useState<BudgetOptimizationReport | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Real calculations
  const totalBudget = event.totalBudget || 0;
  const totalActual = expenses.reduce((sum, item) => sum + (item.actualCost || item.estimatedCost || 0), 0);
  const remainingBudget = totalBudget - totalActual;
  const utilizationPercentage = totalBudget > 0 ? Math.round((totalActual / totalBudget) * 100) : 0;
  const isOverBudget = remainingBudget < 0;
  const isApproachingBudget = !isOverBudget && utilizationPercentage >= 80;

  // Filtered expenses
  const filteredExpenses = expenses.filter((item) => {
    const matchCategory = selectedCategory === 'all' || item.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchDate = !selectedDate || (item.date && item.date.startsWith(selectedDate));
    return matchCategory && matchDate;
  });

  // Grouped for Recharts
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((item) => {
    const normCat = item.category.charAt(0).toUpperCase() + item.category.slice(1).toLowerCase();
    categoryTotals[normCat] = (categoryTotals[normCat] || 0) + (item.actualCost || item.estimatedCost || 0);
  });

  const chartData = Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value,
  }));

  const handleOpenAdd = () => {
    setEditingExpense(null);
    setFormData({
      title: '',
      category: 'Venue',
      estimatedCost: 0,
      actualCost: 0,
      isPaid: false,
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
    setIsExpenseModalOpen(true);
  };

  const handleOpenEdit = (expense: ExpenseItem) => {
    setEditingExpense(expense);
    setFormData({
      title: expense.title,
      category: expense.category,
      estimatedCost: expense.estimatedCost,
      actualCost: expense.actualCost,
      isPaid: expense.isPaid,
      date: expense.date || new Date().toISOString().split('T')[0],
      notes: expense.notes || '',
    });
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingExpense) {
      await updateExpense(editingExpense.id, {
        title: formData.title,
        category: formData.category,
        estimatedCost: Number(formData.estimatedCost) || 0,
        actualCost: Number(formData.actualCost) || 0,
        isPaid: formData.isPaid,
        date: formData.date,
        notes: formData.notes,
      });
    } else {
      await addExpense({
        eventId: event.id,
        userId: event.userId,
        title: formData.title,
        category: formData.category,
        estimatedCost: Number(formData.estimatedCost) || 0,
        actualCost: Number(formData.actualCost) || 0,
        isPaid: formData.isPaid,
        date: formData.date,
        notes: formData.notes,
      });
    }
    setIsExpenseModalOpen(false);
    onRefresh();
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm(isHi ? 'क्या आप इस खर्च को हटाना चाहते हैं?' : 'Are you sure you want to delete this expense?')) {
      await deleteExpense(id);
      onRefresh();
    }
  };

  const handleSaveTotalBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateEvent(event.id, { totalBudget: Number(newTotalBudget) || 0 });
    setIsBudgetModalOpen(false);
    onRefresh();
  };

  const handleGenerateAiReport = async () => {
    setIsAiReportModalOpen(true);
    setGeneratingReport(true);
    setAiError(null);
    try {
      const report = await generateBudgetOptimizationReport(totalBudget, expenses, isHi ? 'hi' : 'en');
      setAiReport(report);
    } catch (err: any) {
      setAiError(err?.message || (isHi ? 'एआई रिपोर्ट जनरेट करने में त्रुटि।' : 'Failed to generate AI budget report.'));
    } finally {
      setGeneratingReport(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Warnings */}
      {isOverBudget && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 flex items-center justify-between gap-3 shadow-warm-xs">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
            <div>
              <p className="font-bold text-sm">
                {isHi ? 'बजट सीमा पार हो गई है!' : 'Budget Limit Exceeded!'}
              </p>
              <p className="text-xs text-red-700 dark:text-red-300">
                {isHi
                  ? `आप अपने निर्धारित बजट से ₹${Math.abs(remainingBudget).toLocaleString('en-IN')} अधिक खर्च कर चुके हैं।`
                  : `You have exceeded your planned budget by ₹${Math.abs(remainingBudget).toLocaleString('en-IN')}.`}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setIsBudgetModalOpen(true)} className="text-xs shrink-0 bg-white">
            {isHi ? 'बजट बढ़ाएं' : 'Adjust Budget'}
          </Button>
        </div>
      )}

      {isApproachingBudget && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 flex items-center gap-3 shadow-warm-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-xs font-medium">
            {isHi
              ? `सावधानी: आपने अपने बजट का ${utilizationPercentage}% उपयोग कर लिया है। केवल ₹${remainingBudget.toLocaleString('en-IN')} शेष हैं।`
              : `Caution: You have utilized ${utilizationPercentage}% of your total budget. Only ₹${remainingBudget.toLocaleString('en-IN')} remains.`}
          </p>
        </div>
      )}

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted">
              {isHi ? 'कुल निर्धारित बजट' : 'Total Planned Budget'}
            </span>
            <button
              onClick={() => {
                setNewTotalBudget(event.totalBudget || 0);
                setIsBudgetModalOpen(true);
              }}
              className="text-xs text-planova-rose hover:underline font-semibold"
            >
              {isHi ? 'संपादित करें' : 'Edit'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <IndianRupee className="w-6 h-6 text-planova-brown dark:text-planova-cream-100" />
            <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
              ₹{totalBudget.toLocaleString('en-IN')}
            </span>
          </div>
        </Card>

        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-xs font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted mb-2">
            {isHi ? 'कुल खर्च / प्रतिबद्ध' : 'Total Committed / Spent'}
          </span>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-planova-rose" />
            <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
              ₹{totalActual.toLocaleString('en-IN')}
            </span>
          </div>
          <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted mt-1 block">
            {expenses.length} {isHi ? 'खर्च प्रविष्टियाँ' : 'expense entries'}
          </span>
        </Card>

        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-xs font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted mb-2">
            {isHi ? 'शेष राशि (Balance)' : 'Remaining Balance'}
          </span>
          <div className="flex items-center gap-2">
            <TrendingDown className={`w-6 h-6 ${isOverBudget ? 'text-red-500' : 'text-planova-olive'}`} />
            <span className={`text-2xl font-bold font-display ${isOverBudget ? 'text-red-600' : 'text-planova-olive'}`}>
              ₹{remainingBudget.toLocaleString('en-IN')}
            </span>
          </div>
          <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted mt-1 block">
            {isOverBudget ? (isHi ? 'बजट पार' : 'Deficit') : (isHi ? 'सुरक्षित शेष' : 'Available')}
          </span>
        </Card>

        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-xs font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted mb-2">
            {isHi ? 'बजट उपयोग प्रतिशत' : 'Budget Utilization'}
          </span>
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
              {utilizationPercentage}%
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              isOverBudget
                ? 'bg-red-100 text-red-700'
                : isApproachingBudget
                ? 'bg-amber-100 text-amber-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {isOverBudget ? '100%+' : `${100 - utilizationPercentage}% Left`}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-planova-cream-200 dark:bg-planova-dark-border overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                isOverBudget ? 'bg-red-500' : isApproachingBudget ? 'bg-amber-500' : 'bg-planova-olive'
              }`}
              style={{ width: `${Math.min(utilizationPercentage, 100)}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Main Budget Content: Chart + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Interactive Recharts Distribution */}
        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border lg:col-span-1 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <PieChartIcon className="w-5 h-5 text-planova-rose" />
            <h3 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'श्रेणीवार खर्च वितरण' : 'Expense Distribution'}
            </h3>
          </div>

          {chartData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-planova-brown/60 dark:text-planova-dark-muted">
              <PieChartIcon className="w-12 h-12 text-planova-pink/60 mb-2" />
              <p className="text-xs">
                {isHi ? 'खर्च दर्ज होने के बाद चार्ट दिखाई देगा' : 'Add expenses to see category breakdown'}
              </p>
            </div>
          ) : (
            <div className="w-full h-64">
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
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Cost']}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* AI Optimizer CTA Button */}
          <div className="mt-4 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
            <Button
              variant="outline"
              className="w-full text-xs font-bold border-planova-rose text-planova-rose hover:bg-planova-rose hover:text-white flex items-center justify-center gap-2"
              onClick={handleGenerateAiReport}
            >
              <Sparkles className="w-4 h-4" />
              <span>{isHi ? 'एआई बजट अनुकूलन रिपोर्ट' : 'AI Budget Optimization Report'}</span>
            </Button>
          </div>
        </Card>

        {/* Right Columns: Expenses Table with Filter & Add */}
        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border lg:col-span-2 flex flex-col">
          {/* Header & Filter Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display font-bold text-lg text-planova-brown dark:text-planova-cream-100">
                {isHi ? 'खर्च सूची' : 'Itemized Expenses'}
              </h3>
              <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
                {isHi ? 'सभी दर्ज वास्तविक और अनुमानित लागतें' : 'All recorded actual and estimated costs'}
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenAdd}
              className="text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isHi ? 'नया खर्च जोड़ें' : 'Add Expense'}</span>
            </Button>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-planova-cream-100/70 dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border mb-4">
            <div className="flex items-center gap-1.5 text-xs text-planova-brown/70 dark:text-planova-dark-muted">
              <Filter className="w-3.5 h-3.5 text-planova-rose" />
              <span className="font-semibold">{isHi ? 'फ़िल्टर:' : 'Filter:'}</span>
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
            >
              <option value="all">{isHi ? 'सभी श्रेणियां' : 'All Categories'}</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {isHi ? cat.labelHi : cat.labelEn}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
            />

            {(selectedCategory !== 'all' || selectedDate) && (
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedDate('');
                }}
                className="text-xs text-planova-rose hover:underline font-semibold"
              >
                {isHi ? 'रीसेट' : 'Clear'}
              </button>
            )}
          </div>

          {/* Table */}
          {filteredExpenses.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border rounded-2xl">
              <DollarSign className="w-10 h-10 text-planova-rose/50 mb-2" />
              <p className="font-semibold text-sm text-planova-brown dark:text-planova-cream-100">
                {isHi ? 'कोई खर्च नहीं मिला' : 'No expenses recorded'}
              </p>
              <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted mt-1 max-w-xs">
                {isHi
                  ? 'अपने इवेंट के लिए वेन्यू, डेकोर या कैटरिंग का खर्च दर्ज करना शुरू करें।'
                  : 'Start tracking actual payments and estimated costs for this event.'}
              </p>
              <Button variant="outline" size="sm" onClick={handleOpenAdd} className="mt-4 text-xs">
                {isHi ? '+ खर्च जोड़ें' : '+ Add First Expense'}
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-planova-cream-300 dark:border-planova-dark-border text-planova-brown/60 dark:text-planova-dark-muted uppercase tracking-wider">
                    <th className="pb-3 font-semibold">{isHi ? 'शीर्षक' : 'Item'}</th>
                    <th className="pb-3 font-semibold">{isHi ? 'श्रेणी' : 'Category'}</th>
                    <th className="pb-3 font-semibold">{isHi ? 'तारीख' : 'Date'}</th>
                    <th className="pb-3 font-semibold text-right">{isHi ? 'लागत' : 'Cost'}</th>
                    <th className="pb-3 font-semibold text-center">{isHi ? 'भुगतान स्थिति' : 'Status'}</th>
                    <th className="pb-3 font-semibold text-right">{isHi ? 'क्रियाएं' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-planova-cream-200 dark:divide-planova-dark-border">
                  {filteredExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-planova-cream-100/40 dark:hover:bg-planova-dark-card/50 transition-colors">
                      <td className="py-3 font-medium text-planova-brown dark:text-planova-cream-100">
                        <div>
                          <span>{exp.title}</span>
                          {exp.notes && (
                            <span className="block text-[10px] text-planova-brown/50 dark:text-planova-dark-muted italic">
                              {exp.notes}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown dark:text-planova-cream-200 text-[11px] font-medium">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-3 text-planova-brown/70 dark:text-planova-dark-muted">
                        {exp.date || '—'}
                      </td>
                      <td className="py-3 text-right font-bold text-planova-brown dark:text-planova-cream-100">
                        ₹{(exp.actualCost || exp.estimatedCost || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            exp.isPaid
                              ? 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          {exp.isPaid ? (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              <span>{isHi ? 'भुगतान पूर्ण' : 'Paid'}</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-3 h-3" />
                              <span>{isHi ? 'लंबित' : 'Pending'}</span>
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(exp)}
                            className="p-1 rounded hover:bg-planova-cream-200 dark:hover:bg-planova-dark-bg text-planova-brown/70 hover:text-planova-brown transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Add / Edit Expense Modal */}
      <Modal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        title={editingExpense ? (isHi ? 'खर्च संपादित करें' : 'Edit Expense') : (isHi ? 'नया खर्च जोड़ें' : 'Add New Expense')}
      >
        <form onSubmit={handleSaveExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'खर्च का शीर्षक *' : 'Expense Title *'}
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={isHi ? 'उदा. मुख्य मंडप सजावट' : 'e.g. Main Mandap Flowers'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'श्रेणी' : 'Category'}
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {isHi ? cat.labelHi : cat.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'तारीख' : 'Date'}
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
              </input>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'वास्तविक / अंतिम लागत (₹)' : 'Actual Cost (₹)'}
              </label>
              <input
                type="number"
                min="0"
                value={formData.actualCost}
                onChange={(e) => setFormData({ ...formData, actualCost: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'अनुमानित लागत (₹)' : 'Estimated Cost (₹)'}
              </label>
              <input
                type="number"
                min="0"
                value={formData.estimatedCost}
                onChange={(e) => setFormData({ ...formData, estimatedCost: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isPaid"
              checked={formData.isPaid}
              onChange={(e) => setFormData({ ...formData, isPaid: e.target.checked })}
              className="w-4 h-4 rounded text-planova-rose border-planova-cream-300 focus:ring-planova-rose"
            />
            <label htmlFor="isPaid" className="text-xs font-semibold text-planova-brown dark:text-planova-cream-200">
              {isHi ? 'भुगतान हो चुका है (Paid in full)' : 'Mark as paid in full'}
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'टिप्पणी / नोट्स (वैकल्पिक)' : 'Notes / Vendor reference'}
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={isHi ? 'उदा. 50% एडवांस दिया गया' : 'e.g. 50% advance given via UPI'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsExpenseModalOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {isHi ? 'सहेजें' : 'Save Expense'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Total Budget Modal */}
      <Modal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        title={isHi ? 'कुल बजट समायोजित करें' : 'Adjust Total Event Budget'}
      >
        <form onSubmit={handleSaveTotalBudget} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'कुल निर्धारित बजट (₹)' : 'Total Budget (₹)'}
            </label>
            <input
              type="number"
              min="0"
              required
              value={newTotalBudget}
              onChange={(e) => setNewTotalBudget(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-base font-bold"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsBudgetModalOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {isHi ? 'अपडेट करें' : 'Update Budget'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Budget Optimization Report Modal */}
      <Modal
        isOpen={isAiReportModalOpen}
        onClose={() => setIsAiReportModalOpen(false)}
        title={isHi ? 'NOVA AI बजट अनुकूलन रिपोर्ट' : 'NOVA AI Budget Optimization Report'}
      >
        {generatingReport ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-10 h-10 border-4 border-planova-rose/30 border-t-planova-rose rounded-full animate-spin" />
            <p className="font-semibold text-sm text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'NOVA आपके खर्चों का विश्लेषण कर रही है...' : 'NOVA is auditing your budget and expenses...'}
            </p>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted max-w-sm">
              {isHi ? 'बचत के अवसर और वेंडर मोलभाव की रणनीतियां खोजी जा रही हैं।' : 'Searching for negotiation leverage and 5-15% cost savings.'}
            </p>
          </div>
        ) : aiError ? (
          <div className="py-6 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-sm text-red-600">{aiError}</p>
            <Button variant="primary" size="sm" onClick={handleGenerateAiReport}>
              {isHi ? 'पुनः प्रयास करें' : 'Retry'}
            </Button>
          </div>
        ) : aiReport ? (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
            {/* Overview */}
            <div className="p-3.5 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-card border border-planova-pink/40">
              <span className="font-bold uppercase tracking-wider text-[10px] text-planova-rose block mb-1">
                {isHi ? 'कार्यकारी सारांश' : 'Executive Overview'}
              </span>
              <p className="text-planova-brown dark:text-planova-cream-100 font-medium leading-relaxed">
                {aiReport.overview}
              </p>
            </div>

            {/* Potential Savings */}
            {aiReport.totalSavingsPotential > 0 && (
              <div className="p-3.5 rounded-xl bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 flex items-center justify-between">
                <div>
                  <span className="font-bold uppercase tracking-wider text-[10px] text-green-700 dark:text-green-300 block">
                    {isHi ? 'संभावित बचत क्षमता' : 'Identified Savings Potential'}
                  </span>
                  <span className="text-xl font-bold font-display text-green-800 dark:text-green-200">
                    ~₹{aiReport.totalSavingsPotential.toLocaleString('en-IN')}
                  </span>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            )}

            {/* Savings Opportunities */}
            {aiReport.savingsOpportunities?.length > 0 && (
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-2">
                  {isHi ? 'बचत के मुख्य अवसर' : 'Cost Optimization Opportunities'}
                </h4>
                <ul className="space-y-1.5">
                  {aiReport.savingsOpportunities.map((opp, idx) => (
                    <li key={idx} className="flex items-start gap-2 p-2.5 rounded-lg bg-white dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border text-planova-brown/90 dark:text-planova-dark-text">
                      <span className="w-4 h-4 rounded-full bg-planova-rose/20 text-planova-rose flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{opp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Negotiation Tips */}
            {aiReport.negotiationTips?.length > 0 && (
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-2">
                  {isHi ? 'वेंडर मोलभाव व अनुबंध युक्तियां' : 'Vendor Negotiation & Contracting Tips'}
                </h4>
                <ul className="space-y-1.5">
                  {aiReport.negotiationTips.map((tip, idx) => (
                    <li key={idx} className="p-2.5 rounded-lg bg-planova-cream-100/60 dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border text-planova-brown/80 dark:text-planova-dark-text">
                      • {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Closing summary */}
            {aiReport.summary && (
              <p className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted italic border-t border-planova-cream-300 dark:border-planova-dark-border pt-2">
                "{aiReport.summary}"
              </p>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
};
