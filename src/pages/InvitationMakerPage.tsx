import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { INVITATION_TEMPLATES } from '../data/invitationTemplates';
import { InvitationData, PlanovaEvent } from '../types';
import { getEventsByUser, saveInvitation, getInvitationByEvent } from '../services/dataService';
import { generateInvitationWording } from '../services/geminiService';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { toPng, toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';
import {
  Mail,
  Download,
  Sparkles,
  Save,
  Check,
  Type,
  Palette,
  FileText,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Crown,
  Upload,
  Image as ImageIcon,
  X,
  RefreshCw,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageCompressor';

export const InvitationMakerPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isHi = i18n.language.startsWith('hi');

  const cardRef = useRef<HTMLDivElement>(null);
  const [userEvents, setUserEvents] = useState<PlanovaEvent[]>([]);
  const [targetEventId, setTargetEventId] = useState<string>('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // User photo upload states (Zero-Cost local canvas compression)
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Active Invitation State
  const [invite, setInvite] = useState<InvitationData>({
    eventId: '',
    userId: user?.uid || '',
    hostName: 'Mr. & Mrs. Sharma',
    eventName: 'Royal Wedding & Reception',
    date: '18 December 2026',
    time: '07:00 PM onwards',
    venue: 'The Grand Palace Heritage Lawn',
    fullAddress: 'Amer Road, Jaipur, Rajasthan',
    specialMessage:
      'Together with their families, cordially invite you to celebrate the joyous union of their hearts.',
    contactInfo: 'RSVP: +91 98765 43210',
    templateId: INVITATION_TEMPLATES[0].id,
    fontFamily: 'serif',
    fontSize: 'medium',
    primaryColor: '#724319',
    textColor: '#42250E',
    backgroundColor: '#FFF9EE',
    accentColor: '#D88180',
    hasBorder: true,
    hasFloralAccents: true,
    hasGaneshIcon: true,
  });

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((events) => {
        setUserEvents(events);
        if (events.length > 0) {
          const firstEvent = events[0];
          setTargetEventId(firstEvent.id);
          setInvite((prev) => ({
            ...prev,
            eventId: firstEvent.id,
            eventName: firstEvent.name,
            date: firstEvent.date,
            venue: firstEvent.location,
          }));

          // Check if an invitation is already saved for this event
          getInvitationByEvent(firstEvent.id).then((saved) => {
            if (saved) {
              setInvite(saved);
            }
          });
        }
      });
    }
  }, [user]);

  const handleSelectTemplate = (templateId: string) => {
    const tpl = INVITATION_TEMPLATES.find((t) => t.id === templateId);
    if (tpl && tpl.defaultData) {
      setInvite((prev) => ({
        ...prev,
        ...tpl.defaultData,
        templateId: tpl.id,
      }));
    }
  };

  const handleUserPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setPhotoError(null);
    setIsUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 600, 600, 0.82);
      setInvite((prev) => ({
        ...prev,
        userPhotoUrl: compressed.dataUrl,
      }));
    } catch {
      setPhotoError(isHi ? 'तस्वीर प्रोसेस करने में विफल।' : 'Failed to compress photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    setInvite((prev) => ({ ...prev, userPhotoUrl: undefined }));
  };

  const handleAiWording = async () => {
    setIsAiGenerating(true);
    try {
      const generated = await generateInvitationWording(
        {
          hostName: invite.hostName,
          eventName: invite.eventName,
          date: invite.date,
          venue: invite.venue,
          tone: 'royal',
        },
        i18n.language
      );
      setInvite((prev) => ({
        ...prev,
        specialMessage: generated.message,
        contactInfo: generated.rsvpLine || prev.contactInfo,
      }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'AI Wording Generation failed. Check API key.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSaveInvitation = async () => {
    if (!targetEventId || !user) return;
    await saveInvitation({
      ...invite,
      eventId: targetEventId,
      userId: user.uid,
    });
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 3500);
  };

  // Download Handlers
  const handleDownload = async (format: 'png' | 'jpg' | 'pdf') => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const element = cardRef.current;
      const fileName = `Planova_Invite_${invite.eventName.replace(/\s+/g, '_')}`;

      if (format === 'png') {
        const dataUrl = await toPng(element, { pixelRatio: 2.5 });
        const link = document.createElement('a');
        link.download = `${fileName}.png`;
        link.href = dataUrl;
        link.click();
      } else if (format === 'jpg') {
        const dataUrl = await toJpeg(element, { pixelRatio: 2.5, quality: 0.95 });
        const link = document.createElement('a');
        link.download = `${fileName}.jpg`;
        link.href = dataUrl;
        link.click();
      } else if (format === 'pdf') {
        const dataUrl = await toPng(element, { pixelRatio: 2.5 });
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (element.offsetHeight * pdfWidth) / element.offsetWidth;
        pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${fileName}.pdf`);
      }
    } catch (err) {
      console.error('Export error', err);
      alert('Could not generate export. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-planova-cream-300 dark:border-planova-dark-border pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 rounded-xl bg-planova-rose/15 text-planova-rose">
                <Mail className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {isHi ? 'डिजिटल निमंत्रण पत्र स्टूडियो' : 'Digital Invitation Maker'}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-planova-brown/70 dark:text-planova-dark-muted">
              {isHi
                ? 'सुंदर विवाह पत्रिकाएं और ई-कार्ड्स तैयार करें, एआई से संदेश लिखवाएं और PDF/PNG में डाउनलोड करें।'
                : 'Design bespoke couture invitations, generate heartfelt wording with NOVA AI, and download print-ready PDFs or PNGs.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {userEvents.length > 0 && (
              <select
                value={targetEventId}
                onChange={(e) => {
                  const evId = e.target.value;
                  setTargetEventId(evId);
                  const ev = userEvents.find((x) => x.id === evId);
                  if (ev) {
                    setInvite((p) => ({
                      ...p,
                      eventId: ev.id,
                      eventName: ev.name,
                      date: ev.date,
                      venue: ev.location,
                    }));
                  }
                }}
                className="px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs font-semibold text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
              >
                {userEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    Event: {ev.name} ({ev.date})
                  </option>
                ))}
              </select>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveInvitation}
              leftIcon={<Save className="w-4 h-4" />}
            >
              {isHi ? 'निमंत्रण सहेजें' : 'Save Invitation'}
            </Button>
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>
              {isHi
                ? 'निमंत्रण पत्र आपके खाते और इवेंट में सुरक्षित सहेज लिया गया!'
                : 'Invitation successfully saved to your event records!'}
            </span>
          </div>
        )}

        {/* Template Selector Carousel */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-dark-text mb-3">
            {isHi ? 'टेम्पलेट चुनें:' : 'Select Couture Template:'}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {INVITATION_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl.id)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  invite.templateId === tpl.id
                    ? 'border-planova-rose ring-2 ring-planova-rose/30 bg-planova-rose/10'
                    : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card hover:bg-planova-cream-50'
                }`}
              >
                <span className="text-[10px] uppercase font-bold text-planova-rose block">
                  {tpl.category}
                </span>
                <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text line-clamp-1 mt-0.5">
                  {isHi ? tpl.nameHi : tpl.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Studio Workspace: Form Editor on Left, Live Preview on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Editor Form */}
          <div className="lg:col-span-6 space-y-5">
            <Card variant="default" className="p-6 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-planova-cream-200 dark:border-planova-dark-border">
                <span className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                  Event & Host Details
                </span>
                <Button
                  variant="cream"
                  size="sm"
                  onClick={handleAiWording}
                  isLoading={isAiGenerating}
                  leftIcon={<Sparkles className="w-3.5 h-3.5 text-planova-rose" />}
                  className="text-xs"
                >
                  Draft with NOVA AI
                </Button>
              </div>

              <div>
                <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                  Host Name / Senders
                </label>
                <input
                  type="text"
                  value={invite.hostName}
                  onChange={(e) => setInvite({ ...invite, hostName: e.target.value })}
                  placeholder="e.g. Mr. & Mrs. Sharma"
                  className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                  Event Name / Celebration
                </label>
                <input
                  type="text"
                  value={invite.eventName}
                  onChange={(e) => setInvite({ ...invite, eventName: e.target.value })}
                  placeholder="e.g. Royal Wedding & Reception"
                  className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Event Date
                  </label>
                  <input
                    type="text"
                    value={invite.date}
                    onChange={(e) => setInvite({ ...invite, date: e.target.value })}
                    placeholder="e.g. 18 December 2026"
                    className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Time / Muhurat
                  </label>
                  <input
                    type="text"
                    value={invite.time}
                    onChange={(e) => setInvite({ ...invite, time: e.target.value })}
                    placeholder="e.g. 07:00 PM onwards"
                    className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                  Venue Name
                </label>
                <input
                  type="text"
                  value={invite.venue}
                  onChange={(e) => setInvite({ ...invite, venue: e.target.value })}
                  placeholder="e.g. The Grand Palace Heritage Lawn"
                  className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                  Full Venue Address
                </label>
                <input
                  type="text"
                  value={invite.fullAddress}
                  onChange={(e) => setInvite({ ...invite, fullAddress: e.target.value })}
                  placeholder="e.g. Amer Road, Jaipur, Rajasthan"
                  className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                  Special Message / Wording
                </label>
                <textarea
                  rows={3}
                  value={invite.specialMessage}
                  onChange={(e) => setInvite({ ...invite, specialMessage: e.target.value })}
                  placeholder="Warm invitation message..."
                  className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                  Contact & RSVP Line
                </label>
                <input
                  type="text"
                  value={invite.contactInfo}
                  onChange={(e) => setInvite({ ...invite, contactInfo: e.target.value })}
                  placeholder="e.g. RSVP: +91 98765 43210"
                  className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>

              {/* Typography & Color Customization */}
              <div className="pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-dark-text block">
                  Aesthetic Controls
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-planova-brown/70 dark:text-planova-dark-muted uppercase mb-1">
                      Typography Font
                    </label>
                    <select
                      value={invite.fontFamily}
                      onChange={(e) =>
                        setInvite({ ...invite, fontFamily: e.target.value as InvitationData['fontFamily'] })
                      }
                      className="w-full px-3 py-1.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text"
                    >
                      <option value="serif">Playfair Serif</option>
                      <option value="sans">Modern Sans</option>
                      <option value="display">Cinzel Regal</option>
                      <option value="devanagari">Devanagari Traditional</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-planova-brown/70 dark:text-planova-dark-muted uppercase mb-1">
                      Card Background Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={invite.backgroundColor}
                        onChange={(e) => setInvite({ ...invite, backgroundColor: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                      />
                      <span className="text-xs font-mono">{invite.backgroundColor}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={invite.hasBorder}
                      onChange={(e) => setInvite({ ...invite, hasBorder: e.target.checked })}
                      className="w-4 h-4 rounded text-planova-rose"
                    />
                    <span>Decorative Border</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={invite.hasFloralAccents}
                      onChange={(e) => setInvite({ ...invite, hasFloralAccents: e.target.checked })}
                      className="w-4 h-4 rounded text-planova-rose"
                    />
                    <span>Floral Vignettes</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={invite.hasGaneshIcon}
                      onChange={(e) => setInvite({ ...invite, hasGaneshIcon: e.target.checked })}
                      className="w-4 h-4 rounded text-planova-rose"
                    />
                    <span>Sacred Auspicious Mark</span>
                  </label>
                </div>

                {/* User Portrait / Photo Upload (Zero-Cost Client Canvas) */}
                <div className="pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-dark-text block">
                      {isHi ? 'व्यक्तिगत तस्वीर (जोड़े / आयोजक)' : 'Host / Couple Portrait Photo'}
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      {isHi ? 'कम्प्रेस्ड (<300KB)' : 'Compressed (<300KB)'}
                    </span>
                  </div>

                  {invite.userPhotoUrl ? (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border">
                      <div className="flex items-center gap-3">
                        <img
                          src={invite.userPhotoUrl}
                          alt="Uploaded Portrait"
                          className="w-10 h-10 rounded-full object-cover border border-amber-600/40"
                        />
                        <span className="text-xs font-semibold text-planova-brown dark:text-planova-dark-text">
                          {isHi ? 'तस्वीर कार्ड में जोड़ी गई' : 'Portrait embedded in card'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{isHi ? 'हटाएं' : 'Remove'}</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-planova-rose/50 bg-planova-rose/5 hover:bg-planova-rose/10 cursor-pointer transition-colors text-xs font-semibold text-planova-brown dark:text-planova-dark-text">
                        <Upload className="w-4 h-4 text-planova-rose" />
                        <span>
                          {isUploadingPhoto
                            ? isHi
                              ? 'तस्वीर प्रोसेस हो रही है...'
                              : 'Compressing Photo...'
                            : isHi
                            ? 'तस्वीर अपलोड करें (JPG, PNG)'
                            : 'Upload Portrait Photo (JPG, PNG)'}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleUserPhotoUpload}
                          disabled={isUploadingPhoto}
                          className="hidden"
                        />
                      </label>
                      {photoError && <p className="text-[10px] text-red-600 mt-1">{photoError}</p>}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Live Preview & Download Card */}
          <div className="lg:col-span-6 space-y-5">
            {/* Download Buttons Bar */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
              <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text">
                Export High-Res Invitation:
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload('png')}
                  disabled={isExporting}
                  className="text-xs"
                >
                  PNG
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload('jpg')}
                  disabled={isExporting}
                  className="text-xs"
                >
                  JPG
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleDownload('pdf')}
                  disabled={isExporting}
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  className="text-xs"
                >
                  PDF
                </Button>
              </div>
            </div>

            {/* PREVIEW CONTAINER (Export Target) */}
            <div className="flex justify-center">
              <div
                ref={cardRef}
                style={{
                  backgroundColor: invite.backgroundColor,
                  color: invite.textColor,
                  fontFamily:
                    invite.fontFamily === 'serif'
                      ? 'Playfair Display, serif'
                      : invite.fontFamily === 'devanagari'
                      ? 'Noto Sans Devanagari, sans-serif'
                      : invite.fontFamily === 'display'
                      ? 'Cinzel, Georgia, serif'
                      : 'Plus Jakarta Sans, sans-serif',
                }}
                className={`w-full max-w-md p-8 sm:p-10 rounded-3xl shadow-2xl transition-all relative overflow-hidden text-center ${
                  invite.hasBorder ? 'border-4 border-double border-amber-600/40' : ''
                }`}
              >
                {/* Decorative Floral Corner Vignettes */}
                {invite.hasFloralAccents && (
                  <>
                    <div className="absolute top-2 left-2 text-2xl opacity-60">🌸</div>
                    <div className="absolute top-2 right-2 text-2xl opacity-60">🌸</div>
                    <div className="absolute bottom-2 left-2 text-2xl opacity-60">🌿</div>
                    <div className="absolute bottom-2 right-2 text-2xl opacity-60">🌿</div>
                  </>
                )}

                {/* Sacred Icon (if enabled) */}
                {invite.hasGaneshIcon && (
                  <div className="text-3xl text-amber-600 mb-2 font-serif relative z-10">
                    ॥ श्री गणेशाय नमः ॥
                  </div>
                )}

                {/* User Portrait Photo (Zero-Cost Canvas Compressed) */}
                {invite.userPhotoUrl && (
                  <div className="my-2.5 flex justify-center relative z-10">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-amber-600/50 shadow-md">
                      <img
                        src={invite.userPhotoUrl}
                        alt="Celebration Portrait"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}

                {/* Host Line */}
                <p className="text-xs sm:text-sm uppercase tracking-widest text-planova-brown/80 font-semibold mb-3">
                  {invite.hostName}
                </p>

                {/* Invitation Event Title */}
                <h2
                  style={{ color: invite.primaryColor }}
                  className="text-2xl sm:text-3xl font-bold font-display leading-tight mb-4"
                >
                  {invite.eventName}
                </h2>

                {/* Heartfelt Message */}
                <p className="text-xs sm:text-sm leading-relaxed mb-6 italic opacity-90 max-w-xs mx-auto">
                  “{invite.specialMessage}”
                </p>

                {/* Date and Time Badges */}
                <div className="py-4 my-4 border-y border-amber-600/20 flex items-center justify-center gap-6 text-xs sm:text-sm font-semibold">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-planova-rose" />
                    <span>{invite.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-planova-rose" />
                    <span>{invite.time}</span>
                  </div>
                </div>

                {/* Venue Details */}
                <div className="space-y-1 mb-6 text-xs sm:text-sm">
                  <p className="font-bold flex items-center justify-center gap-1.5">
                    <MapPin className="w-4 h-4 text-planova-olive shrink-0" />
                    <span>{invite.venue}</span>
                  </p>
                  <p className="text-xs opacity-75">{invite.fullAddress}</p>
                </div>

                {/* RSVP Contact */}
                <p className="text-[11px] font-bold tracking-wider uppercase text-planova-rose">
                  {invite.contactInfo}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
