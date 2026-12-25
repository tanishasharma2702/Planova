import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle,
  XCircle,
  HelpCircle,
  Sparkles,
  Globe,
  Utensils,
  MessageSquare,
  Send,
  Heart,
} from 'lucide-react';
import { getPublicEventById, submitPublicRsvp } from '../services/dataService';
import { PlanovaEvent, RsvpStatus, DietaryPreference, GuestGroup } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const PublicRsvpPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { t, i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [event, setEvent] = useState<PlanovaEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>('Accepted');
  const [plusOnes, setPlusOnes] = useState<number>(0);
  const [dietary, setDietary] = useState<DietaryPreference>('Vegetarian');
  const [group, setGroup] = useState<GuestGroup>('Friends');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [rsvpMessage, setRsvpMessage] = useState('');
  // Honeypot for bot protection
  const [honeypot, setHoneypot] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId) return;
      setLoading(true);
      try {
        const data = await getPublicEventById(eventId);
        setEvent(data);
      } catch (err) {
        console.error('Error fetching event for RSVP', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [eventId]);

  const toggleLanguage = () => {
    i18n.changeLanguage(isHi ? 'en' : 'hi');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Zero-Cost Honeypot Bot Detection
    // If hidden honeypot input contains any value, it's an automated spam bot
    if (honeypot.trim()) {
      setSubmitted(true);
      return;
    }

    if (!eventId || !name.trim() || !phone.trim()) {
      setError(isHi ? 'कृपया नाम और फोन नंबर दर्ज करें।' : 'Please enter your name and phone number.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await submitPublicRsvp(eventId, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        rsvpStatus,
        dietary,
        plusOnes: Number(plusOnes) || 0,
        group,
        specialRequirements: specialRequirements.trim(),
        rsvpMessage: rsvpMessage.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || (isHi ? 'RSVP सबमिट करने में विफल। पुनः प्रयास करें।' : 'Failed to submit RSVP. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-planova-rose/30 border-t-planova-rose rounded-full animate-spin" />
          <p className="text-sm font-medium text-planova-brown/70 dark:text-planova-dark-muted">
            {isHi ? 'निमंत्रण विवरण लोड हो रहा है...' : 'Loading celebration details...'}
          </p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-planova-pink/30 flex items-center justify-center text-planova-brown">
            <Sparkles className="w-8 h-8 text-planova-rose" />
          </div>
          <h2 className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100 mb-2">
            {isHi ? 'इवेंट नहीं मिला' : 'Celebration Not Found'}
          </h2>
          <p className="text-planova-brown/70 dark:text-planova-dark-muted text-sm mb-6">
            {isHi
              ? 'यह निमंत्रण लिंक अमान्य हो सकता है या इवेंट हटा दिया गया है।'
              : 'This RSVP link may be invalid, expired, or the event has been removed.'}
          </p>
          <Link to="/">
            <Button variant="primary" className="w-full">
              {isHi ? 'PLANOVA होम पर जाएं' : 'Go to PLANOVA Home'}
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Top Header */}
        <header className="flex items-center justify-between mb-8 pb-4 border-b border-planova-cream-300 dark:border-planova-dark-border">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl bg-planova-cream-200 dark:bg-planova-dark-card border border-planova-pink/50 flex items-center justify-center shadow-warm-xs">
              <Sparkles className="w-4 h-4 text-planova-rose" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg text-planova-brown dark:text-planova-cream-100 leading-tight">
                PLANOVA
              </span>
              <span className="text-[9px] uppercase tracking-wider text-planova-rose font-semibold">
                {isHi ? 'स्मार्ट प्लानिंग। भव्य उत्सव।' : 'Plan Smart. Celebrate Big.'}
              </span>
            </div>
          </Link>

          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-planova-cream-200 dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border hover:border-planova-rose transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-planova-rose" />
            <span>{isHi ? 'English' : 'हिन्दी'}</span>
          </button>
        </header>

        {submitted ? (
          /* Success Screen */
          <Card className="p-8 text-center border-planova-olive/50 bg-gradient-to-b from-white to-planova-cream-100/50 dark:from-planova-dark-card dark:to-planova-dark-bg">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-planova-olive/20 flex items-center justify-center text-planova-olive">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mb-2">
              {isHi ? 'आपका RSVP दर्ज हो गया है!' : 'RSVP Received With Joy!'}
            </h2>
            <p className="text-base text-planova-brown/80 dark:text-planova-dark-muted mb-6">
              {isHi
                ? `धन्यवाद ${name}! आपकी उपस्थिति स्थिति: "${rsvpStatus}" सफलतापूर्वक दर्ज कर ली गई है।`
                : `Thank you, ${name}! Your response ("${rsvpStatus}") has been confirmed for ${event.name}.`}
            </p>

            <div className="p-4 rounded-2xl bg-planova-cream-200/60 dark:bg-planova-dark-bg/60 border border-planova-cream-300 dark:border-planova-dark-border text-left mb-6 space-y-2">
              <div className="flex items-center gap-2 text-sm text-planova-brown/80 dark:text-planova-dark-text">
                <Calendar className="w-4 h-4 text-planova-rose" />
                <span className="font-semibold">{event.date}</span>
                {event.time && <span>• {event.time}</span>}
              </div>
              <div className="flex items-center gap-2 text-sm text-planova-brown/80 dark:text-planova-dark-text">
                <MapPin className="w-4 h-4 text-planova-rose" />
                <span>{event.location}</span>
              </div>
              {plusOnes > 0 && (
                <div className="flex items-center gap-2 text-sm text-planova-brown/80 dark:text-planova-dark-text">
                  <Users className="w-4 h-4 text-planova-rose" />
                  <span>
                    {isHi ? `अतिरिक्त मेहमान: +${plusOnes}` : `Additional Guests: +${plusOnes}`}
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted mb-6">
              {isHi
                ? 'आयोजक को आपकी प्रतिक्रिया के बारे में सूचित कर दिया गया है।'
                : 'The host has been notified in their PLANOVA Event Workspace.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => setSubmitted(false)}
                className="text-xs"
              >
                {isHi ? 'उत्तर संपादित करें' : 'Update My RSVP'}
              </Button>
              <Link to="/">
                <Button variant="primary" className="text-xs">
                  {isHi ? 'PLANOVA के बारे में जानें' : 'Discover PLANOVA'}
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          /* RSVP Form */
          <div className="space-y-6">
            {/* Event Invitation Banner */}
            <Card className="p-6 bg-gradient-to-br from-planova-cream-100 to-planova-pink/20 dark:from-planova-dark-card dark:to-planova-dark-bg border border-planova-pink/40 shadow-warm-md">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-planova-rose/15 text-planova-rose text-xs font-semibold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{event.type}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mb-3">
                {event.name}
              </h1>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-planova-brown/80 dark:text-planova-dark-muted">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-planova-rose shrink-0" />
                  <span>{event.date}</span>
                  {event.time && <span>• {event.time}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-planova-rose shrink-0" />
                  <span>{event.location}</span>
                </div>
              </div>

              {event.specialRequirements && (
                <p className="mt-4 pt-3 border-t border-planova-cream-300 dark:border-planova-dark-border text-xs text-planova-brown/70 dark:text-planova-dark-muted italic">
                  "{event.specialRequirements}"
                </p>
              )}
            </Card>

            {/* RSVP Response Card */}
            <Card className="p-6 sm:p-8 shadow-warm-sm border border-planova-cream-300 dark:border-planova-dark-border">
              <h2 className="text-xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mb-1">
                {isHi ? 'अपनी उपस्थिति की पुष्टि करें' : 'Please Confirm Your Attendance'}
              </h2>
              <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted mb-6">
                {isHi
                  ? 'कृपया नीचे दिए गए फॉर्म को भरकर आयोजक को अपनी उपस्थिति बताएं।'
                  : 'Let the host know if you will be celebrating with them by completing the form below.'}
              </p>

              {error && (
                <div className="p-3 mb-6 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-red-700 dark:text-red-300 text-xs">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Zero-Cost Bot Honeypot field (hidden from legitimate users) */}
                <div style={{ display: 'none', position: 'absolute', left: '-9999px' }} aria-hidden="true">
                  <label htmlFor="hp_confirm_field">Leave this empty</label>
                  <input
                    id="hp_confirm_field"
                    type="text"
                    name="hp_confirm_field"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {/* Attendance Buttons */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-200 mb-2">
                    {isHi ? 'क्या आप उपस्थित होंगे? *' : 'Will You Attend? *'}
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus('Accepted')}
                      className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                        rsvpStatus === 'Accepted'
                          ? 'border-planova-olive bg-planova-olive/15 text-planova-brown dark:text-planova-cream-100 ring-2 ring-planova-olive/30 font-bold'
                          : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card hover:border-planova-olive/50'
                      }`}
                    >
                      <CheckCircle className={`w-5 h-5 ${rsvpStatus === 'Accepted' ? 'text-planova-olive' : 'text-gray-400'}`} />
                      <span className="text-xs">{isHi ? 'हाँ, आऊंगा/आऊंगी' : 'Yes, Attending'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRsvpStatus('Maybe')}
                      className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                        rsvpStatus === 'Maybe'
                          ? 'border-amber-500 bg-amber-500/15 text-planova-brown dark:text-planova-cream-100 ring-2 ring-amber-500/30 font-bold'
                          : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card hover:border-amber-400'
                      }`}
                    >
                      <HelpCircle className={`w-5 h-5 ${rsvpStatus === 'Maybe' ? 'text-amber-500' : 'text-gray-400'}`} />
                      <span className="text-xs">{isHi ? 'शायद / अनिश्चित' : 'Maybe'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRsvpStatus('Declined')}
                      className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                        rsvpStatus === 'Declined'
                          ? 'border-planova-rose bg-planova-rose/15 text-planova-brown dark:text-planova-cream-100 ring-2 ring-planova-rose/30 font-bold'
                          : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card hover:border-planova-rose/50'
                      }`}
                    >
                      <XCircle className={`w-5 h-5 ${rsvpStatus === 'Declined' ? 'text-planova-rose' : 'text-gray-400'}`} />
                      <span className="text-xs">{isHi ? 'उपस्थित नहीं हो सकूंगा' : 'Regretfully Decline'}</span>
                    </button>
                  </div>
                </div>

                {/* Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5">
                      {isHi ? 'आपका पूरा नाम *' : 'Your Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isHi ? 'उदा. रोहन शर्मा' : 'e.g. Rohan Sharma'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm focus:outline-none focus:ring-2 focus:ring-planova-rose"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5">
                      {isHi ? 'फ़ोन नंबर *' : 'Phone Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm focus:outline-none focus:ring-2 focus:ring-planova-rose"
                    />
                  </div>
                </div>

                {/* Email & Relationship */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5">
                      {isHi ? 'ईमेल (वैकल्पिक)' : 'Email Address (Optional)'}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm focus:outline-none focus:ring-2 focus:ring-planova-rose"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5">
                      {isHi ? 'संबंध / समूह' : 'Relationship / Group'}
                    </label>
                    <select
                      value={group}
                      onChange={(e) => setGroup(e.target.value as GuestGroup)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm focus:outline-none focus:ring-2 focus:ring-planova-rose"
                    >
                      <option value="Family">{isHi ? 'परिवार (Family)' : 'Family'}</option>
                      <option value="Friends">{isHi ? 'मित्र (Friends)' : 'Friends'}</option>
                      <option value="Relatives">{isHi ? 'रिश्तेदार (Relatives)' : 'Relatives'}</option>
                      <option value="College">{isHi ? 'कॉलेज / सहपाठी (College)' : 'College'}</option>
                      <option value="Colleagues">{isHi ? 'सहकर्मी (Colleagues)' : 'Colleagues'}</option>
                      <option value="Others">{isHi ? 'अन्य (Others)' : 'Others'}</option>
                    </select>
                  </div>
                </div>

                {/* If attending, show Plus-Ones and Dietary preferences */}
                {rsvpStatus !== 'Declined' && (
                  <div className="p-4 rounded-2xl bg-planova-cream-100/60 dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5">
                          {isHi ? 'अतिरिक्त मेहमान (Plus Ones)' : 'Additional Guests with You'}
                        </label>
                        <select
                          value={plusOnes}
                          onChange={(e) => setPlusOnes(Number(e.target.value))}
                          className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
                        >
                          <option value={0}>{isHi ? 'केवल मैं (Solo)' : 'Just Me (Solo)'}</option>
                          <option value={1}>{isHi ? '+1 व्यक्ति (+1 Guest)' : '+1 Guest'}</option>
                          <option value={2}>{isHi ? '+2 व्यक्ति (+2 Guests)' : '+2 Guests'}</option>
                          <option value={3}>{isHi ? '+3 व्यक्ति (+3 Guests)' : '+3 Guests'}</option>
                          <option value={4}>{isHi ? '+4 व्यक्ति (+4 Guests)' : '+4 Guests'}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5 flex items-center gap-1.5">
                          <Utensils className="w-3.5 h-3.5 text-planova-olive" />
                          <span>{isHi ? 'भोजन प्राथमिकता' : 'Dietary Preference'}</span>
                        </label>
                        <select
                          value={dietary}
                          onChange={(e) => setDietary(e.target.value as DietaryPreference)}
                          className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
                        >
                          <option value="Vegetarian">{isHi ? 'शाकाहारी (Vegetarian)' : 'Vegetarian'}</option>
                          <option value="Jain">{isHi ? 'जैन भोजन (Jain)' : 'Jain'}</option>
                          <option value="Non-Vegetarian">{isHi ? 'मांसाहारी (Non-Vegetarian)' : 'Non-Vegetarian'}</option>
                          <option value="Vegan">{isHi ? 'वीगन (Vegan)' : 'Vegan'}</option>
                          <option value="None">{isHi ? 'कोई विशेष प्राथमिकता नहीं' : 'No Preference'}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5">
                        {isHi ? 'विशेष आवश्यकताएं / एलर्जी (यदि कोई हो)' : 'Special Dietary Needs / Allergies (Optional)'}
                      </label>
                      <input
                        type="text"
                        value={specialRequirements}
                        onChange={(e) => setSpecialRequirements(e.target.value)}
                        placeholder={isHi ? 'उदा. नट एलर्जी, व्हीलचेयर आवश्यकता' : 'e.g. Nut allergy, ground floor seating'}
                        className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* Blessings / Message */}
                <div>
                  <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1.5 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-planova-rose" />
                    <span>{isHi ? 'आयोजक के लिए शुभकामनाएं / संदेश' : 'Message or Wishes for the Host'}</span>
                  </label>
                  <textarea
                    rows={2}
                    value={rsvpMessage}
                    onChange={(e) => setRsvpMessage(e.target.value)}
                    placeholder={isHi ? 'उदा. बधाई हो! आपके उत्सव में शामिल होने के लिए उत्सुक हूँ।' : 'e.g. Heartiest congratulations! Looking forward to celebrating together.'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm focus:outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>

                {/* Submit button */}
                <Button
                  type="submit"
                  variant="primary"
                  className="w-full py-3 text-sm font-bold shadow-warm-md flex items-center justify-center gap-2"
                  disabled={submitting}
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{isHi ? 'RSVP सबमिट करें' : 'Submit My RSVP'}</span>
                    </>
                  )}
                </Button>
              </form>
            </Card>
          </div>
        )}

        <footer className="mt-12 text-center text-xs text-planova-brown/50 dark:text-planova-dark-muted">
          <p>© {new Date().getFullYear()} PLANOVA. {isHi ? 'स्मार्ट प्लानिंग। भव्य उत्सव।' : 'Plan Smart. Celebrate Big.'}</p>
        </footer>
      </div>
    </div>
  );
};
export default PublicRsvpPage;
