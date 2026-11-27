import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getEventById, getGuestsByEvent, addGuest, updateGuest, deleteGuest } from '../services/dataService';
import { PlanovaEvent, GuestItem, GuestGroup, InvitationStatus, RsvpStatus, DietaryPreference } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import {
  Users,
  UserPlus,
  ArrowLeft,
  Mail,
  Phone,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Edit2,
  Utensils,
} from 'lucide-react';

export const EventGuestsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [event, setEvent] = useState<PlanovaEvent | null>(null);
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterRsvp, setFilterRsvp] = useState<string>('all');
  const [filterGroup, setFilterGroup] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    group: 'Family' as GuestGroup,
    invitationStatus: 'Not Sent' as InvitationStatus,
    rsvpStatus: 'Pending' as RsvpStatus,
    dietary: 'Vegetarian' as DietaryPreference,
    plusOnes: 0,
    notes: '',
  });

  const loadData = async () => {
    if (!eventId || !user) return;
    setLoading(true);
    try {
      const ev = await getEventById(eventId, user.uid);
      setEvent(ev);
      const list = await getGuestsByEvent(eventId, user.uid);
      setGuests(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId, user]);

  // Real metric computations
  const totalInvited = guests.reduce((sum, g) => sum + 1 + (g.plusOnes || 0), 0);
  const attendingCount = guests.filter((g) => g.rsvpStatus === 'Attending').reduce((s, g) => s + 1 + (g.plusOnes || 0), 0);
  const declinedCount = guests.filter((g) => g.rsvpStatus === 'Declined').length;
  const pendingCount = guests.filter((g) => g.rsvpStatus === 'Pending').length;

  const handleOpenAdd = () => {
    setEditingGuest(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      group: 'Family',
      invitationStatus: 'Not Sent',
      rsvpStatus: 'Pending',
      dietary: 'Vegetarian',
      plusOnes: 0,
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (guest: GuestItem) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name,
      email: guest.email,
      phone: guest.phone,
      group: guest.group,
      invitationStatus: guest.invitationStatus,
      rsvpStatus: guest.rsvpStatus,
      dietary: guest.dietary,
      plusOnes: guest.plusOnes,
      notes: guest.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !user) return;

    if (editingGuest) {
      await updateGuest(editingGuest.id, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        group: formData.group,
        invitationStatus: formData.invitationStatus,
        rsvpStatus: formData.rsvpStatus,
        dietary: formData.dietary,
        plusOnes: Number(formData.plusOnes),
        notes: formData.notes,
      });
    } else {
      await addGuest({
        eventId,
        userId: user.uid,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        group: formData.group,
        invitationStatus: formData.invitationStatus,
        rsvpStatus: formData.rsvpStatus,
        dietary: formData.dietary,
        plusOnes: Number(formData.plusOnes),
        notes: formData.notes,
      });
    }
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    await deleteGuest(id);
    loadData();
  };

  const filteredGuests = guests.filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.phone.includes(searchQuery);
    const matchesRsvp = filterRsvp === 'all' || g.rsvpStatus === filterRsvp;
    const matchesGroup = filterGroup === 'all' || g.group === filterGroup;
    return matchesSearch && matchesRsvp && matchesGroup;
  });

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
                Guest Management & RSVPs
              </span>
              <h1 className="text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {event?.name || 'Guest List'}
              </h1>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAdd}
            leftIcon={<UserPlus className="w-4 h-4" />}
            className="shadow-rose-glow text-xs"
          >
            Add New Guest
          </Button>
        </div>

        {/* Real RSVP Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Total Guest Headcount
            </span>
            <span className="text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mt-1 block">
              {totalInvited}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Attending (Confirmed)
            </span>
            <span className="text-2xl font-display font-bold text-emerald-600 mt-1 block">
              {attendingCount}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Pending Response
            </span>
            <span className="text-2xl font-display font-bold text-amber-500 mt-1 block">
              {pendingCount}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Declined
            </span>
            <span className="text-2xl font-display font-bold text-rose-500 mt-1 block">
              {declinedCount}
            </span>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-planova-brown/40 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or phone..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filterRsvp}
              onChange={(e) => setFilterRsvp(e.target.value)}
              className="px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs text-planova-brown dark:text-planova-dark-text outline-none"
            >
              <option value="all">All RSVP States</option>
              <option value="Attending">Attending</option>
              <option value="Pending">Pending</option>
              <option value="Declined">Declined</option>
            </select>

            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs text-planova-brown dark:text-planova-dark-text outline-none"
            >
              <option value="all">All Groups</option>
              <option value="Family">Family</option>
              <option value="Friends">Friends</option>
              <option value="VIP">VIP</option>
              <option value="Colleagues">Colleagues</option>
            </select>
          </div>
        </div>

        {/* Guest List Cards / Table */}
        <Card variant="default" className="p-0 overflow-hidden dark:bg-planova-dark-card dark:border-planova-dark-border">
          {filteredGuests.length === 0 ? (
            <div className="p-12 text-center text-xs text-planova-brown/60">
              No guests found. Click "Add New Guest" to start building your guest list.
            </div>
          ) : (
            <div className="divide-y divide-planova-cream-200 dark:divide-planova-dark-border">
              {filteredGuests.map((g) => (
                <div
                  key={g.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-planova-cream-50/50 dark:hover:bg-planova-dark-surface transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-sm font-bold text-planova-brown dark:text-planova-dark-text">
                        {g.name}
                      </strong>
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-planova-cream-200 dark:bg-planova-dark-surface text-planova-brown">
                        {g.group}
                      </span>
                      {g.plusOnes > 0 && (
                        <span className="text-[10px] font-semibold text-planova-rose">
                          +{g.plusOnes} Guests
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-planova-brown/70 dark:text-planova-dark-muted mt-1">
                      {g.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-planova-rose" />
                          <span>{g.phone}</span>
                        </span>
                      )}
                      {g.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-planova-olive" />
                          <span>{g.email}</span>
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-[11px] font-medium">
                        <Utensils className="w-3 h-3 text-planova-brown/50" />
                        <span>{g.dietary}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        g.rsvpStatus === 'Attending'
                          ? 'bg-emerald-50 text-emerald-700'
                          : g.rsvpStatus === 'Declined'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      RSVP: {g.rsvpStatus}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(g)}
                        className="p-1.5 rounded-lg text-planova-brown/60 hover:text-planova-brown hover:bg-planova-cream-100"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(g.id)}
                        className="p-1.5 rounded-lg text-rose-500/70 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Add / Edit Guest Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingGuest ? 'Edit Guest' : 'Add Guest to List'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveGuest} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Radhika Sharma"
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="radhika@example.com"
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Group / Affiliation</label>
              <select
                value={formData.group}
                onChange={(e) => setFormData({ ...formData, group: e.target.value as GuestGroup })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              >
                <option value="Family">Family</option>
                <option value="Friends">Friends</option>
                <option value="VIP">VIP</option>
                <option value="Colleagues">Colleagues</option>
                <option value="Neighbors">Neighbors</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Plus Ones (Extra Seats)</label>
              <input
                type="number"
                min="0"
                max="10"
                value={formData.plusOnes}
                onChange={(e) => setFormData({ ...formData, plusOnes: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">RSVP Status</label>
              <select
                value={formData.rsvpStatus}
                onChange={(e) => setFormData({ ...formData, rsvpStatus: e.target.value as RsvpStatus })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              >
                <option value="Pending">Pending</option>
                <option value="Attending">Attending</option>
                <option value="Declined">Declined</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Dietary Preference</label>
              <select
                value={formData.dietary}
                onChange={(e) => setFormData({ ...formData, dietary: e.target.value as DietaryPreference })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              >
                <option value="Vegetarian">Pure Vegetarian</option>
                <option value="Jain">Jain Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="None">No Preference</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Guest
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
