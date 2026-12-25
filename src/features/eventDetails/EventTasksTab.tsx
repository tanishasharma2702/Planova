import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Edit2,
  AlertTriangle,
  Clock,
  Sparkles,
  Filter,
  CheckCircle,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { PlanovaEvent, TaskItem, TaskPriority, TaskStatus } from '../../types';
import { addTask, updateTask, deleteTask } from '../../services/dataService';
import { generateTaskSuggestions, SuggestedTask } from '../../services/geminiService';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { isPast, parseISO, isToday } from 'date-fns';

interface EventTasksTabProps {
  event: PlanovaEvent;
  tasks: TaskItem[];
  onRefresh: () => void;
}

const TASK_CATEGORIES = [
  'Planning',
  'Venue & Staging',
  'Catering & Menu',
  'Decor & Florals',
  'Invitations & RSVPs',
  'Photography & Media',
  'Wardrobe & Styling',
  'Logistics & Travel',
  'Other',
];

export const EventTasksTab: React.FC<EventTasksTabProps> = ({ event, tasks, onRefresh }) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Planning',
    deadline: '',
    priority: 'medium' as TaskPriority,
    status: 'Pending' as TaskStatus,
    notes: '',
  });

  // AI Suggestions Modal
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [generatingAiTasks, setGeneratingAiTasks] = useState(false);
  const [suggestedTasks, setSuggestedTasks] = useState<(SuggestedTask & { selected: boolean })[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);

  // Real calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.isCompleted || t.status === 'Completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress' && !t.isCompleted).length;
  const pendingTasks = tasks.filter((t) => (!t.status || t.status === 'Pending') && !t.isCompleted).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Overdue detection
  const isTaskOverdue = (task: TaskItem): boolean => {
    if (task.isCompleted || task.status === 'Completed') return false;
    if (!task.deadline) return false;
    try {
      const d = parseISO(task.deadline);
      return isPast(d) && !isToday(d);
    } catch {
      return false;
    }
  };

  const overdueCount = tasks.filter(isTaskOverdue).length;

  const handleToggleComplete = async (task: TaskItem) => {
    const nextCompleted = !task.isCompleted;
    const nextStatus: TaskStatus = nextCompleted ? 'Completed' : 'Pending';
    await updateTask(task.id, {
      isCompleted: nextCompleted,
      status: nextStatus,
    });
    onRefresh();
  };

  const handleOpenAdd = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      category: 'Planning',
      deadline: event.date || '',
      priority: 'medium',
      status: 'Pending',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task: TaskItem) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      category: task.category,
      deadline: task.deadline,
      priority: task.priority,
      status: task.status || (task.isCompleted ? 'Completed' : 'Pending'),
      notes: task.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const isCompleted = formData.status === 'Completed';
    if (editingTask) {
      await updateTask(editingTask.id, {
        title: formData.title,
        category: formData.category,
        deadline: formData.deadline,
        priority: formData.priority,
        status: formData.status,
        isCompleted,
        notes: formData.notes,
      });
    } else {
      await addTask({
        eventId: event.id,
        userId: event.userId,
        title: formData.title,
        category: formData.category,
        deadline: formData.deadline,
        priority: formData.priority,
        status: formData.status,
        isCompleted,
        notes: formData.notes,
      });
    }
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDeleteTask = async (id: string) => {
    if (window.confirm(isHi ? 'क्या आप इस कार्य को हटाना चाहते हैं?' : 'Are you sure you want to delete this task?')) {
      await deleteTask(id);
      onRefresh();
    }
  };

  const handleFetchAiSuggestions = async () => {
    setIsAiModalOpen(true);
    setGeneratingAiTasks(true);
    setAiError(null);
    try {
      const list = await generateTaskSuggestions(event.type, event.date, isHi ? 'hi' : 'en');
      setSuggestedTasks(list.map((item) => ({ ...item, selected: true })));
    } catch (err: any) {
      setAiError(err?.message || (isHi ? 'एआई कार्य सुझाव प्राप्त करने में त्रुटि।' : 'Failed to fetch AI task suggestions.'));
    } finally {
      setGeneratingAiTasks(false);
    }
  };

  const handleApproveAiTasks = async () => {
    const selected = suggestedTasks.filter((t) => t.selected);
    for (const item of selected) {
      // Calculate realistic deadline from suggested weeks before
      let deadlineDate = event.date;
      if (item.suggestedDeadlineWeeksBefore && event.date) {
        try {
          const target = new Date(event.date);
          target.setDate(target.getDate() - item.suggestedDeadlineWeeksBefore * 7);
          deadlineDate = target.toISOString().split('T')[0];
        } catch {
          deadlineDate = event.date;
        }
      }

      await addTask({
        eventId: event.id,
        userId: event.userId,
        title: item.title,
        category: item.category || 'Planning',
        deadline: deadlineDate,
        priority: item.priority || 'medium',
        status: 'Pending',
        isCompleted: false,
        notes: item.notes || '',
      });
    }
    setIsAiModalOpen(false);
    onRefresh();
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const isCompleted = task.isCompleted || task.status === 'Completed';
    const isInProgress = task.status === 'In Progress' && !isCompleted;
    const isPending = !isCompleted && !isInProgress;

    const matchStatus =
      filterStatus === 'all' ||
      (filterStatus === 'Completed' && isCompleted) ||
      (filterStatus === 'In Progress' && isInProgress) ||
      (filterStatus === 'Pending' && isPending) ||
      (filterStatus === 'Overdue' && isTaskOverdue(task));

    const matchPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchCategory = filterCategory === 'all' || task.category === filterCategory;

    return matchStatus && matchPriority && matchCategory;
  });

  return (
    <div className="space-y-6">
      {/* Overdue alert banner if any */}
      {overdueCount > 0 && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 flex items-center justify-between gap-3 shadow-warm-xs">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-xs font-semibold">
              {isHi
                ? `चेतावनी: आपके ${overdueCount} कार्य की समय-सीमा बीत चुकी है (Overdue)। कृपया उन्हें शीघ्र पूरा करें।`
                : `Alert: You have ${overdueCount} overdue task(s) past their deadline. Please review them promptly.`}
            </p>
          </div>
          <button
            onClick={() => setFilterStatus('Overdue')}
            className="text-xs font-bold text-red-700 underline shrink-0"
          >
            {isHi ? 'अतिदेय कार्य देखें' : 'View Overdue'}
          </button>
        </div>
      )}

      {/* Progress & Stat Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted mb-1">
            {isHi ? 'कुल कार्य' : 'Total Tasks'}
          </span>
          <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
            {totalTasks}
          </span>
          <span className="block text-[10px] text-planova-brown/50 dark:text-planova-dark-muted mt-1">
            {isHi ? 'आयोजन चेकलिस्ट' : 'Event checklist'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-green-700 dark:text-green-300 mb-1">
            {isHi ? 'पूर्ण कार्य' : 'Completed'}
          </span>
          <span className="text-2xl font-bold font-display text-green-700 dark:text-green-300">
            {completedTasks}
          </span>
          <div className="w-full h-1.5 rounded-full bg-green-100 dark:bg-green-950 mt-2 overflow-hidden">
            <div className="h-full bg-green-500 rounded-full" style={{ width: `${completionRate}%` }} />
          </div>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-1">
            {isHi ? 'प्रगति पर (In Progress)' : 'In Progress'}
          </span>
          <span className="text-2xl font-bold font-display text-blue-700 dark:text-blue-300">
            {inProgressTasks}
          </span>
          <span className="block text-[10px] text-blue-600/70 mt-1">
            {isHi ? 'सक्रिय कार्य' : 'Active work'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-planova-rose mb-1">
            {isHi ? 'पूर्णता दर' : 'Completion Rate'}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
              {completionRate}%
            </span>
          </div>
          <span className="block text-[10px] text-planova-brown/50 dark:text-planova-dark-muted mt-1">
            {pendingTasks} {isHi ? 'लंबित कार्य' : 'pending tasks'}
          </span>
        </Card>
      </div>

      {/* Main Checklist Directory */}
      <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
        {/* Header & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display font-bold text-lg text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'इवेंट कार्य व चेकलिस्ट' : 'Event Action Items & Checklist'}
            </h3>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
              {isHi ? 'प्राथमिकताएं, समय-सीमा और एआई सुझाव ट्रैक करें' : 'Track deadlines, priorities, and AI recommendations'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleFetchAiSuggestions}
              className="text-xs font-bold border-planova-rose text-planova-rose hover:bg-planova-rose hover:text-white flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isHi ? 'NOVA AI सुझाव' : 'Suggest with AI'}</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenAdd}
              className="text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isHi ? 'नया कार्य' : 'Add Task'}</span>
            </Button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-planova-cream-100/70 dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border mb-5">
          <div className="flex items-center gap-1.5 text-xs text-planova-brown/70 dark:text-planova-dark-muted">
            <Filter className="w-3.5 h-3.5 text-planova-rose" />
            <span className="font-semibold">{isHi ? 'फ़िल्टर:' : 'Filter:'}</span>
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
          >
            <option value="all">{isHi ? 'सभी स्थिति' : 'All Statuses'}</option>
            <option value="Pending">{isHi ? 'लंबित (Pending)' : 'Pending'}</option>
            <option value="In Progress">{isHi ? 'प्रगति पर (In Progress)' : 'In Progress'}</option>
            <option value="Completed">{isHi ? 'पूर्ण (Completed)' : 'Completed'}</option>
            <option value="Overdue">{isHi ? 'अतिदेय (Overdue)' : 'Overdue'}</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
          >
            <option value="all">{isHi ? 'सभी प्राथमिकताएं' : 'All Priorities'}</option>
            <option value="high">{isHi ? 'उच्च (High)' : 'High Priority'}</option>
            <option value="medium">{isHi ? 'मध्यम (Medium)' : 'Medium Priority'}</option>
            <option value="low">{isHi ? 'निम्न (Low)' : 'Low Priority'}</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
          >
            <option value="all">{isHi ? 'सभी श्रेणियां' : 'All Categories'}</option>
            {TASK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {(filterStatus !== 'all' || filterPriority !== 'all' || filterCategory !== 'all') && (
            <button
              onClick={() => {
                setFilterStatus('all');
                setFilterPriority('all');
                setFilterCategory('all');
              }}
              className="text-xs text-planova-rose hover:underline font-semibold"
            >
              {isHi ? 'रीसेट' : 'Clear'}
            </button>
          )}
        </div>

        {/* Task List */}
        {filteredTasks.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border rounded-2xl">
            <CheckSquare className="w-10 h-10 text-planova-rose/50 mb-2" />
            <p className="font-semibold text-sm text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'कोई कार्य नहीं मिला' : 'No tasks in this view'}
            </p>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted mt-1 max-w-xs">
              {isHi
                ? 'नया कार्य जोड़ें या NOVA AI से इस इवेंट के लिए चेकलिस्ट सुझवाएं।'
                : 'Add tasks or let NOVA AI generate tailored preparation milestones.'}
            </p>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={handleFetchAiSuggestions} className="text-xs">
                {isHi ? '✨ AI चेकलिस्ट जनरेट करें' : '✨ Generate with AI'}
              </Button>
              <Button variant="primary" size="sm" onClick={handleOpenAdd} className="text-xs">
                {isHi ? '+ कार्य जोड़ें' : '+ Add Task'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const isCompleted = task.isCompleted || task.status === 'Completed';

              return (
                <div
                  key={task.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isCompleted
                      ? 'bg-planova-cream-100/40 dark:bg-planova-dark-card/40 border-planova-cream-300 dark:border-planova-dark-border opacity-75'
                      : overdue
                      ? 'bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
                      : 'bg-white dark:bg-planova-dark-card border-planova-cream-300 dark:border-planova-dark-border hover:border-planova-rose/40'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className="shrink-0 text-planova-rose hover:scale-110 transition-transform"
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5 text-planova-olive fill-planova-olive/20" />
                      ) : (
                        <Square className="w-5 h-5 text-planova-brown/40" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold text-planova-brown dark:text-planova-cream-100 truncate ${
                            isCompleted ? 'line-through text-planova-brown/50 dark:text-planova-dark-muted' : ''
                          }`}
                        >
                          {task.title}
                        </span>

                        {overdue && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 flex items-center gap-1">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>{isHi ? 'अतिदेय (Overdue)' : 'Overdue'}</span>
                          </span>
                        )}

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            task.priority === 'high'
                              ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                              : task.priority === 'medium'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                          }`}
                        >
                          {task.priority}
                        </span>

                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown dark:text-planova-cream-200">
                          {task.category}
                        </span>
                      </div>

                      {task.notes && (
                        <p className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted mt-0.5 truncate">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {task.deadline && (
                      <div className="flex items-center gap-1 text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                        <Calendar className="w-3.5 h-3.5 text-planova-rose" />
                        <span>{task.deadline}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(task)}
                        className="p-1 rounded hover:bg-planova-cream-200 dark:hover:bg-planova-dark-bg text-planova-brown/70 hover:text-planova-brown transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? (isHi ? 'कार्य संपादित करें' : 'Edit Task') : (isHi ? 'नया कार्य जोड़ें' : 'Add New Task')}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'कार्य का शीर्षक *' : 'Task Title *'}
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={isHi ? 'उदा. कैटरर के साथ अंतिम मेन्यू तय करना' : 'e.g. Finalize banquet menu with caterer'}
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
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                {TASK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'समय-सीमा (Deadline)' : 'Deadline Date'}
              </label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'प्राथमिकता' : 'Priority'}
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                <option value="high">{isHi ? 'उच्च (High)' : 'High'}</option>
                <option value="medium">{isHi ? 'मध्यम (Medium)' : 'Medium'}</option>
                <option value="low">{isHi ? 'निम्न (Low)' : 'Low'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'स्थिति' : 'Status'}
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                <option value="Pending">{isHi ? 'लंबित (Pending)' : 'Pending'}</option>
                <option value="In Progress">{isHi ? 'प्रगति पर (In Progress)' : 'In Progress'}</option>
                <option value="Completed">{isHi ? 'पूर्ण (Completed)' : 'Completed'}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'टिप्पणी / विवरण' : 'Notes / Description (Optional)'}
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={isHi ? 'उदा. संपर्क व्यक्ति: रमेश जी' : 'e.g. Contact: Ramesh Ji'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {isHi ? 'सहेजें' : 'Save Task'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Task Suggestions Approval Modal */}
      <Modal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        title={isHi ? 'NOVA AI द्वारा सुझाई गई चेकलिस्ट' : 'NOVA AI Recommended Milestones'}
      >
        {generatingAiTasks ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-10 h-10 border-4 border-planova-rose/30 border-t-planova-rose rounded-full animate-spin" />
            <p className="text-sm font-semibold text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'NOVA आपके आयोजन के लिए कार्य योजना तैयार कर रही है...' : 'Crafting expert event milestones...'}
            </p>
          </div>
        ) : aiError ? (
          <div className="py-6 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-sm text-red-600">{aiError}</p>
            <Button variant="primary" size="sm" onClick={handleFetchAiSuggestions}>
              {isHi ? 'पुनः प्रयास करें' : 'Retry'}
            </Button>
          </div>
        ) : (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
            <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
              {isHi
                ? 'जिन कार्यों को आप अपनी चेकलिस्ट में जोड़ना चाहते हैं, उन्हें चुनें और "चेकलिस्ट में जोड़ें" पर क्लिक करें:'
                : 'Select the tasks you wish to add to your checklist, then click "Approve & Save":'}
            </p>

            <div className="space-y-2">
              {suggestedTasks.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    const next = [...suggestedTasks];
                    next[idx].selected = !next[idx].selected;
                    setSuggestedTasks(next);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                    item.selected
                      ? 'bg-planova-pink/10 border-planova-rose/50 dark:bg-planova-dark-card'
                      : 'bg-white dark:bg-planova-dark-bg border-planova-cream-300 dark:border-planova-dark-border opacity-60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={() => {}}
                    className="w-4 h-4 rounded text-planova-rose mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-xs text-planova-brown dark:text-planova-cream-100">
                        {item.title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown">
                        {item.category}
                      </span>
                    </div>
                    {item.notes && (
                      <p className="text-[11px] text-planova-brown/70 dark:text-planova-dark-muted">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
              <Button variant="outline" size="sm" onClick={() => setIsAiModalOpen(false)}>
                {isHi ? 'रद्द करें' : 'Cancel'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleApproveAiTasks}
                disabled={suggestedTasks.filter((t) => t.selected).length === 0}
              >
                {isHi ? `स्वीकार करें (${suggestedTasks.filter((t) => t.selected).length})` : `Approve Selected (${suggestedTasks.filter((t) => t.selected).length})`}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
