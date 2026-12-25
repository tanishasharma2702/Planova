import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventInterest: 'Wedding',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate real-world feedback
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSent(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        eventInterest: 'Wedding',
        message: '',
      });
      setTimeout(() => setIsSent(false), 6000);
    }, 800);
  };

  return (
    <section id="contact" className="py-20 lg:py-28 bg-[#FFFDF9] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={t('contact.badge')}
          badgeVariant="rose"
          title={t('contact.title')}
          subtitle={t('contact.subtitle')}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Information & Experience Center */}
          <div className="lg:col-span-5 space-y-6">
            <Card variant="cream" className="p-7 border border-planova-cream-300">
              <h3 className="text-xl font-display font-bold text-planova-brown mb-5">
                Project Evaluation & Feedback Centre
              </h3>
              <div className="space-y-5 text-sm text-planova-brown/85">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-planova-brown text-planova-cream-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-planova-olive" />
                  </div>
                  <div>
                    <strong className="block text-planova-brown font-semibold mb-0.5">
                      {t('contact.info.addressTitle')}
                    </strong>
                    <span className="text-xs sm:text-sm">
                      {t('contact.info.address')}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-planova-brown text-planova-cream-100 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-planova-rose" />
                  </div>
                  <div>
                    <strong className="block text-planova-brown font-semibold mb-0.5">
                      {t('contact.info.emailTitle')}
                    </strong>
                    <span className="text-xs sm:text-sm">
                      {t('contact.info.email')}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-planova-brown text-planova-cream-100 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-planova-cream-300" />
                  </div>
                  <div>
                    <strong className="block text-planova-brown font-semibold mb-0.5">
                      {t('contact.info.phoneTitle')}
                    </strong>
                    <span className="text-xs sm:text-sm">
                      {t('contact.info.phone')}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            <div className="p-6 rounded-2xl bg-planova-pink/15 border border-planova-pink/40">
              <h4 className="text-sm font-bold text-planova-brown mb-1.5 font-display">
                Academic Project Demonstration
              </h4>
              <p className="text-xs text-planova-brown/80 leading-relaxed">
                PLANOVA is built on a strict zero-cost architecture utilizing Google Gemini free tier flash models, browser-local data persistence, and Three.js 3D spatial simulation for college evaluation.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Card
              variant="default"
              className="p-8 border border-planova-pink/40 shadow-warm-md"
            >
              {isSent ? (
                <div className="p-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-planova-olive/30 text-planova-brown-900 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-planova-brown" />
                  </div>
                  <h4 className="text-xl font-display font-bold text-planova-brown">
                    Message Sent Successfully
                  </h4>
                  <p className="text-sm text-planova-brown/80 max-w-md mx-auto">
                    {t('contact.success')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1.5">
                        {t('contact.name')}
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder={t('contact.namePlaceholder')}
                        className="w-full px-4 py-2.5 rounded-xl border border-planova-cream-300 bg-planova-cream-50/50 text-xs sm:text-sm text-planova-brown placeholder:text-planova-brown/40 focus:outline-none focus:ring-2 focus:ring-planova-rose"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1.5">
                        {t('contact.email')}
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder={t('contact.emailPlaceholder')}
                        className="w-full px-4 py-2.5 rounded-xl border border-planova-cream-300 bg-planova-cream-50/50 text-xs sm:text-sm text-planova-brown placeholder:text-planova-brown/40 focus:outline-none focus:ring-2 focus:ring-planova-rose"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1.5">
                        {t('contact.phone')}
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder={t('contact.phonePlaceholder')}
                        className="w-full px-4 py-2.5 rounded-xl border border-planova-cream-300 bg-planova-cream-50/50 text-xs sm:text-sm text-planova-brown placeholder:text-planova-brown/40 focus:outline-none focus:ring-2 focus:ring-planova-rose"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1.5">
                        {t('contact.eventInterest')}
                      </label>
                      <select
                        value={formData.eventInterest}
                        onChange={(e) =>
                          setFormData({ ...formData, eventInterest: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-planova-cream-300 bg-planova-cream-50/50 text-xs sm:text-sm text-planova-brown focus:outline-none focus:ring-2 focus:ring-planova-rose"
                      >
                        <option value="Wedding">Royal Wedding</option>
                        <option value="Personal">Birthday / Milestone Celebration</option>
                        <option value="Religious">Religious Puja / Festival</option>
                        <option value="Family">Housewarming / Family Gathering</option>
                        <option value="College">College Cultural Fest</option>
                        <option value="Professional">Corporate Conference / Launch</option>
                        <option value="Other">Custom Event</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1.5">
                      {t('contact.message')}
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder={t('contact.messagePlaceholder')}
                      className="w-full px-4 py-2.5 rounded-xl border border-planova-cream-300 bg-planova-cream-50/50 text-xs sm:text-sm text-planova-brown placeholder:text-planova-brown/40 focus:outline-none focus:ring-2 focus:ring-planova-rose"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isSubmitting}
                    className="w-full justify-center shadow-rose-glow"
                    rightIcon={<Send className="w-4 h-4" />}
                  >
                    {isSubmitting ? t('contact.sending') : t('contact.send')}
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};
