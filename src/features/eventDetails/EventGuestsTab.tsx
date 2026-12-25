import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  UserPlus,
  Trash2,
  Edit2,
  Search,
  CheckCircle,
  XCircle,
  HelpCircle,
  Clock,
  Sparkles,
  Link as LinkIcon,
  Copy,
  ExternalLink,
  Utensils,
  Phone,
  Mail,
  Send,
  Heart,
  Share2,
} from 'lucide-react';
import { PlanovaEvent, GuestItem, GuestGroup, InvitationStatus, RsvpStatus, DietaryPreference } from '../../types';
import { addGuest, updateGuest, deleteGuest } from '../../services/dataService';
import { generatePersonalizedGuestInvite } from '../../services/geminiService';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

interface EventGuestsTabProps {
  event: PlanovaEvent;
  guests: GuestItem[];
  onRefresh: () => void;
}

const GUEST_GROUPS: { key: GuestGroup; labelEn: string; labelHi: string }[] = [
  { key: 'Family', labelEn: 'Family', labelHi: 'परिवार' },
  { key: 'Friends', labelEn: 'Friends', labelHi: 'मित्र' },
  { key: 'Relatives', labelEn: 'Relatives', labelHi: 'रिश्तेदार' },
  { key: 'College', labelEn: 'College', labelHi: 'कॉलेज' },
  { key: 'Colleagues', labelEn: 'Colleagues', labelHi: 'सहकर्मी' },
  { key: 'Others', labelEn: 'Others', labelHi: 'अन्य' },
];

export const EventGuestsTab: React.FC<EventGuestsTabProps> = ({ event, guests, onRefresh }) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedRsvp, setSelectedRsvp] = useState<string>('all');

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    group: 'Family' as GuestGroup,
    invitationStatus: 'Not Sent' as InvitationStatus,
    rsvpStatus: 'Pending' as RsvpStatus,
    dietary: 'Vegetarian' as DietaryPreference,
    plusOnes: 0,
    specialRequirements: '',
    notes: '',
  });

  // Link copied state
  const [copiedLink, setCopiedLink] = useState(false);

  // AI Personalized Message Modal
  const [isAiInviteModalOpen, setIsAiInviteModalOpen] = useState(false);
  const [targetGuestForAi, setTargetGuestForAi] = useState<GuestItem | null>(null);
  const [generatingAiInvite, setGeneratingAiInvite] = useState(false);
  const [aiInviteData, setAiInviteData] = useState<{ greeting: string; headline: string; message: string } | null>(null);

  // Real calculations
  const totalGuestsCount = guests.length;
  const totalInvitedHeads = guests.reduce((sum, g) => sum + 1 + (g.plusOnes || 0), 0);
  const confirmedCount = guests.filter((g) => g.rsvpStatus === 'Accepted' || g.rsvpStatus === 'Attending').reduce((sum, g) => sum + 1 + (g.plusOnes || 0), 0);
  const declinedCount = guests.filter((g) => g.rsvpStatus === 'Declined').length;
  const maybeCount = guests.filter((g) => g.rsvpStatus === 'Maybe' || g.rsvpStatus === 'Pending' || g.rsvpStatus === 'Tentative').length;

  const publicRsvpUrl = `${window.location.origin}/rsvp/${event.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicRsvpUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleOpenAdd = () => {
    setEditingGuest(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      group: 'Family',
      invitationStatus: 'Not Sent',
      rsvpStatus: 'Pending',
      dietary: 'Vegetarian',
      plusOnes: 0,
      specialRequirements: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (guest: GuestItem) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name,
      phone: guest.phone,
      email: guest.email,
      group: guest.group,
      invitationStatus: guest.invitationStatus,
      rsvpStatus: guest.rsvpStatus,
      dietary: guest.dietary,
      plusOnes: guest.plusOnes || 0,
      specialRequirements: guest.specialRequirements || '',
      notes: guest.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGuest) {
      await updateGuest(editingGuest.id, {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        group: formData.group,
        invitationStatus: formData.invitationStatus,
        rsvpStatus: formData.rsvpStatus,
        dietary: formData.dietary,
        plusOnes: Number(formData.plusOnes) || 0,
        specialRequirements: formData.specialRequirements,
        notes: formData.notes,
      });
    } else {
      await addGuest({
        eventId: event.id,
        userId: event.userId,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        group: formData.group,
        invitationStatus: formData.invitationStatus,
        rsvpStatus: formData.rsvpStatus,
        dietary: formData.dietary,
        plusOnes: Number(formData.plusOnes) || 0,
        specialRequirements: formData.specialRequirements,
        notes: formData.notes,
      });
    }
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDeleteGuest = async (id: string) => {
    if (window.confirm(isHi ? 'क्या आप इस मेहमान को हटाना चाहते हैं?' : 'Are you sure you want to remove this guest?')) {
      await deleteGuest(id);
      onRefresh();
    }
  };

  const handleGenerateAiInvite = async (guest: GuestItem) => {
    setTargetGuestForAi(guest);
    setIsAiInviteModalOpen(true);
    setGeneratingAiInvite(true);
    setAiInviteData(null);
    try {
      const result = await generatePersonalizedGuestInvite(
        {
          guestName: guest.name,
          group: guest.group,
          eventName: event.name,
          date: event.date,
          venue: event.location,
          hostName: 'Family',
        },
        isHi ? 'hi' : 'en'
      );
      setAiInviteData(result);
    } catch (err) {
      console.error('Failed to generate AI guest invite', err);
    } finally {
      setGeneratingAiInvite(false);
    }
  };

  // Filtered guests
  const filteredGuests = guests.filter((g) => {
    const matchSearch =
      !searchQuery ||
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.phone.includes(searchQuery) ||
      g.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchGroup = selectedGroup === 'all' || g.group === selectedGroup;
    const matchRsvp =
      selectedRsvp === 'all' ||
      g.rsvpStatus.toLowerCase() === selectedRsvp.toLowerCase() ||
      (selectedRsvp === 'Accepted' && g.rsvpStatus === 'Attending');
    return matchSearch && matchGroup && matchRsvp;
  });

  return (
    <div className="space-y-6">
      {/* Shareable Public RSVP Link Box */}
      <Card className="p-4 sm:p-5 bg-gradient-to-r from-planova-cream-100 via-white to-planova-pink/20 dark:from-planova-dark-card dark:to-planova-dark-bg border border-planova-pink/40 shadow-warm-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-planova-rose/15 text-planova-rose flex items-center justify-center shrink-0">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-planova-brown dark:text-planova-cream-100">
                {isHi ? 'सार्वजनिक शेयर करने योग्य RSVP लिंक' : 'Public Shareable RSVP Link'}
              </h4>
              <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
                {isHi
                  ? 'यह लिंक मेहमानों को व्हाट्सएप या ईमेल पर भेजें। उनकी प्रतिक्रिया सीधे यहाँ दिखेगी।'
                  : 'Share this link with guests. Their RSVP confirmations appear instantly below.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="flex-1 sm:w-64 px-3 py-1.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs font-mono truncate select-all text-planova-brown/80 dark:text-planova-dark-text">
              {publicRsvpUrl}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="text-xs font-bold shrink-0 flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedLink ? (isHi ? 'कॉपी हो गया!' : 'Copied!') : (isHi ? 'कॉपी' : 'Copy')}</span>
            </Button>
            <a href={publicRsvpUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm" className="p-2 text-planova-brown/70 hover:text-planova-brown">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </a>
          </div>
        </div>
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-planova-brown/60 dark:text-planova-dark-muted mb-1">
            {isHi ? 'कुल आमंत्रित (हेडकाउंट)' : 'Total Invited (Heads)'}
          </span>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-planova-brown dark:text-planova-cream-100" />
            <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
              {totalInvitedHeads}
            </span>
          </div>
          <span className="text-[10px] text-planova-brown/50 dark:text-planova-dark-muted">
            {totalGuestsCount} {isHi ? 'प्रविष्टियाँ' : 'guest entries'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-green-700 dark:text-green-300 mb-1">
            {isHi ? 'स्वीकृत / उपस्थित' : 'Confirmed (Accepted)'}
          </span>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-2xl font-bold font-display text-green-700 dark:text-green-300">
              {confirmedCount}
            </span>
          </div>
          <span className="text-[10px] text-green-600/80">
            {totalInvitedHeads > 0 ? `${Math.round((confirmedCount / totalInvitedHeads) * 100)}% attendance` : '0%'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1">
            {isHi ? 'लंबित / शायद' : 'Pending / Maybe'}
          </span>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            <span className="text-2xl font-bold font-display text-amber-700 dark:text-amber-300">
              {maybeCount}
            </span>
          </div>
          <span className="text-[10px] text-amber-600/80">
            {isHi ? 'प्रतीक्षारत' : 'Awaiting RSVP'}
          </span>
        </Card>

        <Card className="p-4 border border-planova-cream-300 dark:border-planova-dark-border">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-red-300 mb-1">
            {isHi ? 'अस्वीकृत (Declined)' : 'Declined'}
          </span>
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <span className="text-2xl font-bold font-display text-red-700 dark:text-red-300">
              {declinedCount}
            </span>
          </div>
          <span className="text-[10px] text-red-600/80">
            {isHi ? 'अनुपस्थित' : 'Cannot make it'}
          </span>
        </Card>
      </div>

      {/* Guest Directory Controls & Table */}
      <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
        {/* Header & Add Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display font-bold text-lg text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'मेहमान सूची व RSVP प्रबंधन' : 'Guest Directory & RSVPs'}
            </h3>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
              {isHi ? 'समूह, आहार प्राथमिकता और व्यक्तिगत निमंत्रण ट्रैक करें' : 'Track groups, dietary choices and custom invitations'}
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAdd}
            className="text-xs font-bold flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isHi ? 'मेहमान जोड़ें' : 'Add Guest'}</span>
          </Button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-planova-cream-100/70 dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border mb-5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-planova-brown/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? 'नाम, फ़ोन या ईमेल खोजें...' : 'Search by name, phone or email...'}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card focus:outline-none focus:ring-1 focus:ring-planova-rose"
            />
          </div>

          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
          >
            <option value="all">{isHi ? 'सभी समूह (All Groups)' : 'All Groups'}</option>
            {GUEST_GROUPS.map((g) => (
              <option key={g.key} value={g.key}>
                {isHi ? g.labelHi : g.labelEn}
              </option>
            ))}
          </select>

          <select
            value={selectedRsvp}
            onChange={(e) => setSelectedRsvp(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card"
          >
            <option value="all">{isHi ? 'सभी RSVP स्थिति' : 'All RSVP Status'}</option>
            <option value="Accepted">{isHi ? 'स्वीकृत (Accepted)' : 'Accepted'}</option>
            <option value="Maybe">{isHi ? 'शायद (Maybe)' : 'Maybe'}</option>
            <option value="Declined">{isHi ? 'अस्वीकृत (Declined)' : 'Declined'}</option>
            <option value="Pending">{isHi ? 'लंबित (Pending)' : 'Pending'}</option>
          </select>

          {(searchQuery || selectedGroup !== 'all' || selectedRsvp !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedGroup('all');
                setSelectedRsvp('all');
              }}
              className="text-xs text-planova-rose hover:underline font-semibold"
            >
              {isHi ? 'रीसेट' : 'Clear'}
            </button>
          )}
        </div>

        {/* Guests Table */}
        {filteredGuests.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border rounded-2xl">
            <Users className="w-10 h-10 text-planova-rose/50 mb-2" />
            <p className="font-semibold text-sm text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'कोई मेहमान नहीं मिला' : 'No guests found'}
            </p>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted mt-1 max-w-xs">
              {isHi
                ? 'नया मेहमान जोड़ें या अपना सार्वजनिक RSVP लिंक दोस्तों और रिश्तेदारों को भेजें।'
                : 'Add guests manually or share your public RSVP link with your attendees.'}
            </p>
            <Button variant="outline" size="sm" onClick={handleOpenAdd} className="mt-4 text-xs">
              {isHi ? '+ मेहमान जोड़ें' : '+ Add First Guest'}
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-planova-cream-300 dark:border-planova-dark-border text-planova-brown/60 dark:text-planova-dark-muted uppercase tracking-wider">
                  <th className="pb-3 font-semibold">{isHi ? 'मेहमान' : 'Guest'}</th>
                  <th className="pb-3 font-semibold">{isHi ? 'समूह' : 'Group'}</th>
                  <th className="pb-3 font-semibold">{isHi ? 'संपर्क' : 'Contact'}</th>
                  <th className="pb-3 font-semibold">{isHi ? 'आहार / आवश्यकताएं' : 'Dietary'}</th>
                  <th className="pb-3 font-semibold text-center">{isHi ? 'RSVP' : 'RSVP'}</th>
                  <th className="pb-3 font-semibold text-right">{isHi ? 'क्रियाएं' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-planova-cream-200 dark:divide-planova-dark-border">
                {filteredGuests.map((guest) => {
                  const isAccepted = guest.rsvpStatus === 'Accepted' || guest.rsvpStatus === 'Attending';
                  const isDeclined = guest.rsvpStatus === 'Declined';
                  const isMaybe = guest.rsvpStatus === 'Maybe' || guest.rsvpStatus === 'Pending' || guest.rsvpStatus === 'Tentative';

                  return (
                    <tr key={guest.id} className="hover:bg-planova-cream-100/40 dark:hover:bg-planova-dark-card/50 transition-colors">
                      <td className="py-3 font-medium text-planova-brown dark:text-planova-cream-100">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-planova-rose/15 text-planova-rose font-bold flex items-center justify-center text-xs shrink-0">
                            {guest.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold">{guest.name}</span>
                            {guest.plusOnes > 0 && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown">
                                +{guest.plusOnes}
                              </span>
                            )}
                            {guest.rsvpMessage && (
                              <p className="text-[10px] text-planova-brown/60 dark:text-planova-dark-muted italic">
                                "{guest.rsvpMessage}"
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown dark:text-planova-cream-200">
                          {guest.group}
                        </span>
                      </td>

                      <td className="py-3 text-planova-brown/80 dark:text-planova-dark-muted">
                        <div className="space-y-0.5">
                          {guest.phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-planova-rose" />
                              <span>{guest.phone}</span>
                            </div>
                          )}
                          {guest.email && (
                            <div className="flex items-center gap-1 text-[11px]">
                              <Mail className="w-3 h-3 text-planova-brown/40" />
                              <span>{guest.email}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3 text-planova-brown/80 dark:text-planova-dark-muted">
                        <div>
                          <span className="font-medium text-xs">{guest.dietary}</span>
                          {guest.specialRequirements && (
                            <span className="block text-[10px] text-planova-rose font-medium">
                              {guest.specialRequirements}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isAccepted
                              ? 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300'
                              : isDeclined
                              ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          {isAccepted ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : isDeclined ? (
                            <XCircle className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          <span>{guest.rsvpStatus}</span>
                        </span>
                      </td>

                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleGenerateAiInvite(guest)}
                            title={isHi ? 'NOVA AI व्यक्तिगत निमंत्रण बनाएं' : 'Generate AI personalized invitation note'}
                            className="p-1 rounded hover:bg-planova-pink/20 text-planova-rose transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(guest)}
                            className="p-1 rounded hover:bg-planova-cream-200 dark:hover:bg-planova-dark-bg text-planova-brown/70 hover:text-planova-brown transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteGuest(guest.id)}
                            className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Guest Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingGuest ? (isHi ? 'मेहमान विवरण संपादित करें' : 'Edit Guest Details') : (isHi ? 'नया मेहमान जोड़ें' : 'Add New Guest')}
      >
        <form onSubmit={handleSaveGuest} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'पूरा नाम *' : 'Full Name *'}
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={isHi ? 'उदा. अमित वर्मा' : 'e.g. Amit Verma'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'फ़ोन नंबर' : 'Phone Number'}
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'ईमेल' : 'Email Address'}
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="amit@example.com"
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'समूह' : 'Group'}
              </label>
              <select
                value={formData.group}
                onChange={(e) => setFormData({ ...formData, group: e.target.value as GuestGroup })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                {GUEST_GROUPS.map((g) => (
                  <option key={g.key} value={g.key}>
                    {isHi ? g.labelHi : g.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'RSVP स्थिति' : 'RSVP Status'}
              </label>
              <select
                value={formData.rsvpStatus}
                onChange={(e) => setFormData({ ...formData, rsvpStatus: e.target.value as RsvpStatus })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                <option value="Accepted">{isHi ? 'स्वीकृत (Accepted)' : 'Accepted'}</option>
                <option value="Maybe">{isHi ? 'शायद (Maybe)' : 'Maybe'}</option>
                <option value="Declined">{isHi ? 'अस्वीकृत (Declined)' : 'Declined'}</option>
                <option value="Pending">{isHi ? 'लंबित (Pending)' : 'Pending'}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'भोजन प्राथमिकता' : 'Dietary'}
              </label>
              <select
                value={formData.dietary}
                onChange={(e) => setFormData({ ...formData, dietary: e.target.value as DietaryPreference })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                <option value="Vegetarian">{isHi ? 'शाकाहारी' : 'Vegetarian'}</option>
                <option value="Jain">{isHi ? 'जैन' : 'Jain'}</option>
                <option value="Non-Vegetarian">{isHi ? 'मांसाहारी' : 'Non-Vegetarian'}</option>
                <option value="Vegan">{isHi ? 'वीगन' : 'Vegan'}</option>
                <option value="None">{isHi ? 'कोई नहीं' : 'None'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'अतिरिक्त मेहमान (+Plus Ones)' : 'Plus Ones (+Guests)'}
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={formData.plusOnes}
                onChange={(e) => setFormData({ ...formData, plusOnes: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'विशेष आवश्यकताएं / एलर्जी' : 'Special Dietary / Needs'}
            </label>
            <input
              type="text"
              value={formData.specialRequirements}
              onChange={(e) => setFormData({ ...formData, specialRequirements: e.target.value })}
              placeholder={isHi ? 'उदा. नट एलर्जी, ग्राउंड फ्लोर सिटिंग' : 'e.g. Nut allergy'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {isHi ? 'सहेजें' : 'Save Guest'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Personalized Invitation Modal */}
      <Modal
        isOpen={isAiInviteModalOpen}
        onClose={() => setIsAiInviteModalOpen(false)}
        title={isHi ? `NOVA AI व्यक्तिगत निमंत्रण संदेश (${targetGuestForAi?.name})` : `NOVA AI Personalized Invite Note (${targetGuestForAi?.name})`}
      >
        {generatingAiInvite ? (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-10 h-10 border-4 border-planova-rose/30 border-t-planova-rose rounded-full animate-spin" />
            <p className="text-sm font-semibold text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'NOVA व्यक्तिगत निमंत्रण तैयार कर रही है...' : 'Crafting tailored invitation wording...'}
            </p>
          </div>
        ) : aiInviteData ? (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-planova-cream-100 to-planova-pink/20 dark:from-planova-dark-card dark:to-planova-dark-bg border border-planova-pink/40 space-y-2">
              <span className="text-[10px] uppercase font-bold text-planova-rose tracking-wider block">
                {aiInviteData.headline}
              </span>
              <p className="font-display text-base font-bold text-planova-brown dark:text-planova-cream-100">
                {aiInviteData.greeting}
              </p>
              <p className="text-planova-brown/90 dark:text-planova-dark-text leading-relaxed italic">
                "{aiInviteData.message}"
              </p>
              <div className="pt-2 text-[11px] text-planova-brown/60 dark:text-planova-dark-muted border-t border-planova-cream-300 dark:border-planova-dark-border">
                RSVP Link: {publicRsvpUrl}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const shareText = `${aiInviteData.greeting}\n\n${aiInviteData.message}\n\nPlease RSVP here: ${publicRsvpUrl}`;
                  navigator.clipboard.writeText(shareText);
                  alert(isHi ? 'संदेश क्लिपबोर्ड पर कॉपी हो गया!' : 'Invitation message copied to clipboard!');
                }}
                className="text-xs flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{isHi ? 'संदेश कॉपी करें' : 'Copy Text for WhatsApp'}</span>
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};
