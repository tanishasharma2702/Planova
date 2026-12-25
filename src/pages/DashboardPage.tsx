import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getEventsByUser, deleteEvent, updateEvent } from '../services/dataService';
import { PlanovaEvent } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import {
  Calendar,
  Sparkles,
  Plus,
  Clock,
  MapPin,
  IndianRupee,
  Users,
  CheckCircle,
  AlertTriangle,
  Layers,
  ArrowRight,
  MoreVertical,
  Trash2,
  Edit3,
  Box,
  Mail,
  CheckSquare,
  PieChart,
} from 'lucide-react';
import { differenceInDays, parseISO, isFuture, isPast } from 'date-fns';

import { EventCountdownBanner } from '../features/eventDetails/EventCountdownBanner';

export const DashboardPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isHi = i18n.language.startsWith('hi');

  const [events, setEvents] = useState<PlanovaEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'planning' | 'completed'>('all');

  // Confirmation Modal for Deletion
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<PlanovaEvent | null>(null);

  // Edit Event Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<PlanovaEvent | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    date: '',
    location: '',
    guestCount: 0,
    totalBudget: 0,
    status: 'planning' as PlanovaEvent['status'],
  });

  const loadEvents = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getEventsByUser(user.uid);
      setEvents(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [user]);

  // Derived real metrics (No fake data!)
  const totalEvents = events.length;
  const upcomingEvents = events.filter((e) => e.status === 'upcoming' || (e.date && isFuture(parseISO(e.date))));
  const planningEvents = events.filter((e) => e.status === 'planning');
  const completedEvents = events.filter((e) => e.status === 'completed' || (e.date && isPast(parseISO(e.date)) && e.status !== 'planning'));
  const totalPlannedBudget = events.reduce((sum, e) => sum + (e.totalBudget || 0), 0);

  // Nearest event countdown & Featured Countdown selection
  const [selectedFeaturedId, setSelectedFeaturedId] = useState<string>(() => {
    return localStorage.getItem('planova_featured_event_id') || '';
  });

  const nextEvent = events
    .filter((e) => e.date && isFuture(parseISO(e.date)))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const featuredEvent = events.find((e) => e.id === selectedFeaturedId) || nextEvent || events[0];

  const handleSelectFeaturedEvent = (id: string) => {
    setSelectedFeaturedId(id);
    localStorage.setItem('planova_featured_event_id', id);
  };

  const handleDeleteConfirm = async () => {
    if (!eventToDelete) return;
    await deleteEvent(eventToDelete.id);
    setDeleteModalOpen(false);
    setEventToDelete(null);
    loadEvents();
  };

  const handleOpenEdit = (evt: PlanovaEvent) => {
    setEventToEdit(evt);
    setEditFormData({
      name: evt.name,
      date: evt.date,
      location: evt.location,
      guestCount: evt.guestCount,
      totalBudget: evt.totalBudget,
      status: evt.status,
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventToEdit) return;
    await updateEvent(eventToEdit.id, {
      name: editFormData.name,
      date: editFormData.date,
      location: editFormData.location,
      guestCount: Number(editFormData.guestCount),
      totalBudget: Number(editFormData.totalBudget),
      status: editFormData.status,
    });
    setEditModalOpen(false);
    setEventToEdit(null);
    loadEvents();
  };

  const handleToggleComplete = async (evt: PlanovaEvent) => {
    const newStatus = evt.status === 'completed' ? 'planning' : 'completed';
    const newProgress = newStatus === 'completed' ? 100 : 50;
    await updateEvent(evt.id, { status: newStatus, progress: newProgress });
    loadEvents();
  };

  const filteredEvents = events.filter((ev) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'upcoming') return ev.status === 'upcoming' || isFuture(parseISO(ev.date));
    if (activeTab === 'planning') return ev.status === 'planning';
    if (activeTab === 'completed') return ev.status === 'completed';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header & Profile Summary */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border-2 border-planova-rose overflow-hidden bg-planova-cream-200 flex items-center justify-center text-3xl shadow-sm shrink-0">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.fullName} className="w-full h-full object-cover" />
              ) : (
                <span>👑</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-planova-rose">
                  {isHi ? 'व्यक्तिगत डैशबोर्ड' : 'Host Portal'}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {isHi ? `नमस्ते, ${user?.fullName || 'योजनाकार'}` : `Welcome back, ${user?.fullName || 'Host'}`}
              </h1>
              <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                {user?.city ? `${user.city}, ${user.state}` : 'PLANOVA Event Management Portal'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="md"
              onClick={() => navigate('/nova')}
              leftIcon={<Sparkles className="w-4 h-4 text-planova-rose" />}
              className="text-xs sm:text-sm"
            >
              Ask NOVA AI
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/planner')}
              leftIcon={<Plus className="w-4 h-4" />}
              className="shadow-rose-glow text-xs sm:text-sm"
            >
              {isHi ? 'नया इवेंट बनाएं' : 'Create New Event'}
            </Button>
          </div>
        </div>

        {/* Real Summary Metrics Grid (No fake numbers!) */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/60 dark:text-planova-dark-muted block">
              Total Events
            </span>
            <span className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mt-1 block">
              {totalEvents}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/60 dark:text-planova-dark-muted block">
              Upcoming
            </span>
            <span className="text-2xl sm:text-3xl font-display font-bold text-planova-rose mt-1 block">
              {upcomingEvents.length}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/60 dark:text-planova-dark-muted block">
              In Planning
            </span>
            <span className="text-2xl sm:text-3xl font-display font-bold text-planova-olive mt-1 block">
              {planningEvents.length}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/60 dark:text-planova-dark-muted block">
              Completed
            </span>
            <span className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mt-1 block">
              {completedEvents.length}
            </span>
          </div>

          <div className="col-span-2 lg:col-span-1 p-4 rounded-2xl bg-planova-cream-100 dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted block">
              Total Budget
            </span>
            <span className="text-xl sm:text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mt-1 block truncate">
              ₹{totalPlannedBudget.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Feature 5: Real-Time Event Countdown Banner & Featured Selector */}
        {featuredEvent && (
          <div className="space-y-3">
            {events.length > 1 && (
              <div className="flex items-center justify-between px-2 text-xs">
                <span className="font-bold text-planova-brown/70 dark:text-planova-cream-200">
                  {isHi ? 'काउंटडाउन के लिए चुना गया इवेंट:' : 'Featured Countdown Event:'}
                </span>
                <select
                  value={featuredEvent.id}
                  onChange={(e) => handleSelectFeaturedEvent(e.target.value)}
                  className="px-3 py-1 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs font-semibold text-planova-brown dark:text-planova-cream-100"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name} ({ev.date || 'TBD'})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <EventCountdownBanner event={featuredEvent} />
          </div>
        )}

        {/* MY EVENTS SECTION & CATEGORY TABS */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-planova-cream-300 dark:border-planova-dark-border pb-4">
            <h2 className="text-xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'मेरे उत्सव व कार्यक्रम' : 'My Celebrations & Events'}
            </h2>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'all', label: isHi ? 'सभी' : 'All' },
                { id: 'upcoming', label: isHi ? 'आगामी' : 'Upcoming' },
                { id: 'planning', label: isHi ? 'प्लानिंग में' : 'In Planning' },
                { id: 'completed', label: isHi ? 'संपन्न' : 'Completed' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-planova-brown text-white shadow-sm'
                      : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* REAL DATA DISPLAY OR GENUINE EMPTY STATE */}
          {loading ? (
            <div className="p-12 text-center text-xs font-semibold text-planova-brown/60">
              Loading your celebrations...
            </div>
          ) : filteredEvents.length === 0 ? (
            /* Genuine Empty State (As Strictly Required: No Fake Data!) */
            <Card
              variant="default"
              className="p-12 text-center space-y-4 border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border dark:bg-planova-dark-card"
            >
              <div className="w-16 h-16 rounded-3xl bg-planova-cream-100 dark:bg-planova-dark-surface text-planova-rose mx-auto flex items-center justify-center">
                <Calendar className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-display font-bold text-planova-brown dark:text-planova-cream-100">
                  {isHi ? 'कोई इवेंट नहीं मिला' : 'No Events Found in this View'}
                </h3>
                <p className="text-xs sm:text-sm text-planova-brown/70 dark:text-planova-dark-muted max-w-md mx-auto mt-1">
                  {isHi
                    ? 'आपने अभी तक कोई इवेंट नहीं बनाया है। एआई इवेंट प्लानर के साथ अपनी पहली योजना शुरू करें।'
                    : 'You haven’t scheduled any events yet. Start organizing your dream celebration with NOVA AI!'}
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => navigate('/planner')}
                leftIcon={<Plus className="w-4 h-4" />}
                className="shadow-rose-glow"
              >
                {isHi ? 'पहला इवेंट प्लान करें' : 'Plan Your First Event'}
              </Button>
            </Card>
          ) : (
            /* Real Event Cards Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((evt) => (
                <Card
                  key={evt.id}
                  variant="default"
                  className="flex flex-col justify-between h-full dark:bg-planova-dark-card dark:border-planova-dark-border"
                >
                  <div>
                    {/* Top Badges & Actions */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-planova-cream-200 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text">
                        {evt.type}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleComplete(evt)}
                          className={`text-xs p-1 rounded-lg ${
                            evt.status === 'completed'
                              ? 'text-emerald-600 bg-emerald-50'
                              : 'text-planova-brown/60 hover:text-emerald-600'
                          }`}
                          title={evt.status === 'completed' ? 'Completed' : 'Mark as completed'}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(evt)}
                          className="text-xs p-1 rounded-lg text-planova-brown/60 hover:text-planova-brown"
                          title="Edit event"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEventToDelete(evt);
                            setDeleteModalOpen(true);
                          }}
                          className="text-xs p-1 rounded-lg text-rose-500/70 hover:text-rose-600"
                          title="Delete event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mb-2 line-clamp-1">
                      {evt.name}
                    </h3>

                    <div className="space-y-1.5 text-xs text-planova-brown/75 dark:text-planova-dark-muted mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-planova-rose shrink-0" />
                        <span>{evt.date || 'Date TBD'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-planova-olive shrink-0" />
                        <span className="truncate">{evt.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <IndianRupee className="w-3.5 h-3.5 text-planova-brown shrink-0" />
                        <span>Budget: ₹{evt.totalBudget.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-planova-rose shrink-0" />
                        <span>{evt.guestCount} Guests</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1 mb-5">
                      <div className="flex justify-between text-[10px] font-semibold">
                        <span>Planning Readiness</span>
                        <span>{evt.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-planova-cream-200 dark:bg-planova-dark-surface overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-planova-rose to-planova-olive rounded-full"
                          style={{ width: `${evt.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Module Navigation Buttons */}
                  <div className="pt-4 border-t border-planova-cream-200 dark:border-planova-dark-border space-y-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/events/${evt.id}`)}
                      className="w-full text-xs font-bold py-2 shadow-warm-xs flex items-center justify-center gap-1.5"
                    >
                      <span>{isHi ? 'इवेंट कार्यक्षेत्र खोलें' : 'Open Event Workspace'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>

                    <div className="grid grid-cols-4 gap-2">
                      <button
                        onClick={() => navigate(`/events/${evt.id}?tab=budget`)}
                        className="p-2 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200 text-center flex flex-col items-center gap-1 transition-colors"
                        title="Manage Budget"
                      >
                        <PieChart className="w-4 h-4 text-planova-rose" />
                        <span className="text-[9px] font-bold">Budget</span>
                      </button>

                      <button
                        onClick={() => navigate(`/events/${evt.id}?tab=guests`)}
                        className="p-2 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200 text-center flex flex-col items-center gap-1 transition-colors"
                        title="Manage Guests"
                      >
                        <Users className="w-4 h-4 text-planova-olive" />
                        <span className="text-[9px] font-bold">Guests</span>
                      </button>

                      <button
                        onClick={() => navigate(`/events/${evt.id}?tab=tasks`)}
                        className="p-2 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200 text-center flex flex-col items-center gap-1 transition-colors"
                        title="Tasks & Checklist"
                      >
                        <CheckSquare className="w-4 h-4 text-planova-brown" />
                        <span className="text-[9px] font-bold">Tasks</span>
                      </button>

                      <button
                        onClick={() => navigate(`/invitations?eventId=${evt.id}`)}
                        className="p-2 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200 text-center flex flex-col items-center gap-1 transition-colors"
                        title="Invitation Card"
                      >
                        <Mail className="w-4 h-4 text-planova-rose" />
                        <span className="text-[9px] font-bold">Invite</span>
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CONFIRMATION MODAL: DELETE EVENT */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={isHi ? 'इवेंट हटाने की पुष्टि' : 'Confirm Event Deletion'}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-rose-50 text-rose-800 text-xs">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <p>
              {isHi
                ? `क्या आप वाकई "${eventToDelete?.name}" को हटाना चाहते हैं? इससे जुड़े सभी खर्च, मेहमान और चेकलिस्ट भी हटा दिए जाएंगे।`
                : `Are you sure you want to permanently delete "${eventToDelete?.name}"? All associated budget expenses, guests, and tasks will be erased.`}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="primary" onClick={handleDeleteConfirm} className="bg-rose-600 hover:bg-rose-700">
              {isHi ? 'हटाएं' : 'Delete Permanently'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* EDIT EVENT MODAL */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={isHi ? 'इवेंट विवरण संपादित करें' : 'Edit Event Details'}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Event Name</label>
            <input
              type="text"
              required
              value={editFormData.name}
              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Date</label>
              <input
                type="date"
                required
                value={editFormData.date}
                onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Location</label>
              <input
                type="text"
                required
                value={editFormData.location}
                onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Guests</label>
              <input
                type="number"
                required
                value={editFormData.guestCount}
                onChange={(e) => setEditFormData({ ...editFormData, guestCount: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Budget (₹)</label>
              <input
                type="number"
                required
                value={editFormData.totalBudget}
                onChange={(e) => setEditFormData({ ...editFormData, totalBudget: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Status</label>
            <select
              value={editFormData.status}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  status: e.target.value as PlanovaEvent['status'],
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            >
              <option value="planning">Planning in Progress</option>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" type="button" onClick={() => setEditModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="primary" type="submit">
              {isHi ? 'बदलाव सहेजें' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
