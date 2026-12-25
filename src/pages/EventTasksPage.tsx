import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import {
  getEventById,
  getTasksByEvent,
  addTask,
  updateTask,
  deleteTask,
  getVendorsByEvent,
  addVendor,
  deleteVendor,
} from '../services/dataService';
import { PlanovaEvent, TaskItem, VendorItem, TaskPriority, VendorCategory } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import {
  CheckSquare,
  ArrowLeft,
  Plus,
  Calendar,
  Clock,
  Trash2,
  Edit2,
  CheckCircle,
  Briefcase,
  Phone,
  Mail,
  IndianRupee,
  Layers,
} from 'lucide-react';

export const EventTasksPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [event, setEvent] = useState<PlanovaEvent | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'checklist' | 'vendors'>('checklist');

  // Task Modal State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    category: 'Planning',
    deadline: '',
    priority: 'medium' as TaskPriority,
  });

  // Vendor Modal State
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [vendorForm, setVendorForm] = useState({
    name: '',
    category: 'Venue' as VendorCategory,
    contactPerson: '',
    phone: '',
    email: '',
    quotedAmount: 0,
    notes: '',
  });

  const loadData = async () => {
    if (!eventId || !user) return;
    setLoading(true);
    try {
      const ev = await getEventById(eventId, user.uid);
      setEvent(ev);
      const taskList = await getTasksByEvent(eventId, user.uid);
      setTasks(taskList);
      const vendorList = await getVendorsByEvent(eventId, user.uid);
      setVendors(vendorList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId, user]);

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  // Task Handlers
  const handleToggleTask = async (task: TaskItem) => {
    await updateTask(task.id, { isCompleted: !task.isCompleted });
    loadData();
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !user) return;

    if (editingTask) {
      await updateTask(editingTask.id, {
        title: taskForm.title,
        category: taskForm.category,
        deadline: taskForm.deadline,
        priority: taskForm.priority,
      });
    } else {
      await addTask({
        eventId,
        userId: user.uid,
        title: taskForm.title,
        category: taskForm.category,
        deadline: taskForm.deadline || event?.date || '',
        isCompleted: false,
        priority: taskForm.priority,
      });
    }
    setIsTaskModalOpen(false);
    loadData();
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
    loadData();
  };

  // Vendor Handlers
  const handleSaveVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !user) return;

    await addVendor({
      eventId,
      userId: user.uid,
      name: vendorForm.name,
      category: vendorForm.category,
      contactPerson: vendorForm.contactPerson,
      phone: vendorForm.phone,
      email: vendorForm.email,
      quotedAmount: Number(vendorForm.quotedAmount),
      notes: vendorForm.notes,
    });

    setIsVendorModalOpen(false);
    loadData();
  };

  const handleDeleteVendor = async (id: string) => {
    await deleteVendor(id);
    loadData();
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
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
                Execution & Logistics
              </span>
              <h1 className="text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {event?.name || 'Milestones & Vendors'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'checklist' ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setEditingTask(null);
                  setTaskForm({ title: '', category: 'Planning', deadline: '', priority: 'medium' });
                  setIsTaskModalOpen(true);
                }}
                leftIcon={<Plus className="w-4 h-4" />}
                className="text-xs shadow-rose-glow"
              >
                Add Milestone Task
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setVendorForm({
                    name: '',
                    category: 'Venue',
                    contactPerson: '',
                    phone: '',
                    email: '',
                    quotedAmount: 0,
                    notes: '',
                  });
                  setIsVendorModalOpen(true);
                }}
                leftIcon={<Plus className="w-4 h-4" />}
                className="text-xs shadow-rose-glow"
              >
                Add Vendor Quotation
              </Button>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-planova-cream-300 dark:border-planova-dark-border pb-3">
          <button
            onClick={() => setActiveTab('checklist')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'checklist'
                ? 'bg-planova-brown text-white shadow-sm'
                : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Checklist & Timeline ({tasks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('vendors')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'vendors'
                ? 'bg-planova-brown text-white shadow-sm'
                : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Vendor Organizer ({vendors.length})</span>
          </button>
        </div>

        {/* TAB 1: CHECKLIST & TIMELINE */}
        {activeTab === 'checklist' && (
          <div className="space-y-6">
            {/* Progress Card */}
            <Card variant="cream" className="p-5 border border-planova-cream-300 dark:border-planova-dark-border dark:bg-planova-dark-card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-dark-text">
                  Milestone Task Completion Progress
                </span>
                <span className="text-xs font-bold text-planova-rose font-mono">
                  {completedCount} of {tasks.length} ({progressPercent}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-planova-cream-200 dark:bg-planova-dark-surface overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-planova-rose to-planova-olive rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </Card>

            {/* Task Items List */}
            <Card variant="default" className="p-0 overflow-hidden dark:bg-planova-dark-card dark:border-planova-dark-border">
              {tasks.length === 0 ? (
                <div className="p-10 text-center text-xs text-planova-brown/60">
                  No tasks scheduled. Click "Add Milestone Task" or generate with AI Planner.
                </div>
              ) : (
                <div className="divide-y divide-planova-cream-200 dark:divide-planova-dark-border">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-planova-cream-50/50 dark:hover:bg-planova-dark-surface transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleTask(task)}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                            task.isCompleted
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-planova-brown/40 hover:border-planova-rose'
                          }`}
                        >
                          {task.isCompleted && <CheckCircle className="w-3.5 h-3.5" />}
                        </button>

                        <div>
                          <span
                            className={`text-xs sm:text-sm font-bold block ${
                              task.isCompleted
                                ? 'line-through text-planova-brown/50 dark:text-planova-dark-muted'
                                : 'text-planova-brown dark:text-planova-dark-text'
                            }`}
                          >
                            {task.title}
                          </span>
                          <div className="flex items-center gap-2.5 text-[10px] text-planova-brown/70 dark:text-planova-dark-muted mt-0.5">
                            <span className="uppercase font-semibold">{task.category}</span>
                            {task.deadline && (
                              <span className="flex items-center gap-1 font-mono">
                                <Calendar className="w-3 h-3 text-planova-rose" />
                                <span>{task.deadline}</span>
                              </span>
                            )}
                            <span
                              className={`uppercase font-bold px-1.5 rounded ${
                                task.priority === 'high'
                                  ? 'bg-rose-100 text-rose-800'
                                  : task.priority === 'medium'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 rounded-lg text-rose-500/70 hover:text-rose-600"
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
        )}

        {/* TAB 2: VENDOR ORGANIZER */}
        {activeTab === 'vendors' && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-planova-cream-100 dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border text-xs text-planova-brown/80 dark:text-planova-dark-muted">
              <strong>Organizer Tool:</strong> Save quotes, phone numbers, and notes for caterers, photographers, venues, and decorators. (No automated third-party bookings).
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {vendors.length === 0 ? (
                <div className="col-span-full p-12 text-center text-xs text-planova-brown/60">
                  No vendors recorded yet. Click "Add Vendor Quotation" to store notes.
                </div>
              ) : (
                vendors.map((v) => (
                  <Card key={v.id} variant="default" className="p-5 dark:bg-planova-dark-card dark:border-planova-dark-border flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-planova-rose/15 text-planova-rose">
                          {v.category}
                        </span>
                        <button
                          onClick={() => handleDeleteVendor(v.id)}
                          className="text-rose-500/70 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h4 className="text-base font-display font-bold text-planova-brown dark:text-planova-cream-100 mb-1">
                        {v.name}
                      </h4>
                      {v.contactPerson && (
                        <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted mb-3">
                          Contact: {v.contactPerson}
                        </p>
                      )}

                      <div className="space-y-1.5 text-xs text-planova-brown/80 dark:text-planova-dark-muted mb-4">
                        {v.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-planova-rose" />
                            <span>{v.phone}</span>
                          </div>
                        )}
                        {v.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-planova-olive" />
                            <span>{v.email}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 font-semibold text-planova-brown dark:text-planova-dark-text pt-1">
                          <IndianRupee className="w-3.5 h-3.5 text-planova-olive" />
                          <span>Quoted: ₹{(v.quotedPrice || v.quotedAmount || 0).toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      {v.notes && (
                        <p className="text-[11px] p-2 rounded-lg bg-planova-cream-50 dark:bg-planova-dark-surface text-planova-brown/75 dark:text-planova-dark-muted">
                          “{v.notes}”
                        </p>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Add Milestone Task'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Task Title *</label>
            <input
              type="text"
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="e.g. Finalize bridal makeup artist"
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Category</label>
              <input
                type="text"
                value={taskForm.category}
                onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as TaskPriority })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Deadline Date</label>
            <input
              type="date"
              value={taskForm.deadline}
              onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Vendor Modal */}
      <Modal
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
        title="Add Vendor Quotation"
        maxWidth="md"
      >
        <form onSubmit={handleSaveVendor} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Vendor / Business Name *</label>
            <input
              type="text"
              required
              value={vendorForm.name}
              onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
              placeholder="e.g. Royal Jaipur Sounds & DJ"
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Category</label>
              <select
                value={vendorForm.category}
                onChange={(e) => setVendorForm({ ...vendorForm, category: e.target.value as VendorCategory })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              >
                <option value="Venue">Venue</option>
                <option value="Decorator">Decorator</option>
                <option value="Photographer">Photographer</option>
                <option value="Caterer">Caterer</option>
                <option value="DJ/Music">DJ / Music</option>
                <option value="Makeup Artist">Makeup Artist</option>
                <option value="Florist">Florist</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">Quoted Price (₹)</label>
              <input
                type="number"
                value={vendorForm.quotedAmount}
                onChange={(e) => setVendorForm({ ...vendorForm, quotedAmount: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Contact Person</label>
              <input
                type="text"
                value={vendorForm.contactPerson}
                onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                placeholder="Manager name"
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Phone Number</label>
              <input
                type="tel"
                value={vendorForm.phone}
                onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Notes / Quotation Details</label>
            <textarea
              rows={2}
              value={vendorForm.notes}
              onChange={(e) => setVendorForm({ ...vendorForm, notes: e.target.value })}
              placeholder="Package inclusions, advance payment terms, etc."
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsVendorModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Quotation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
