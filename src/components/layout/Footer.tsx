import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Heart, Mail, Phone, MapPin, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-planova-brown text-planova-cream-100 pt-16 pb-12 border-t-4 border-planova-rose relative overflow-hidden">
      {/* Decorative floral/geometric background accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-planova-rose/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-planova-olive/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-planova-brown-700/80">
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-planova-cream-200 flex items-center justify-center p-1.5 shadow-sm">
                <Sparkles className="w-5 h-5 text-planova-rose" />
              </div>
              <span className="font-display text-2xl font-bold tracking-wider text-planova-cream-100">
                PLANOVA
              </span>
            </div>
            <p className="text-sm font-semibold text-planova-rose uppercase tracking-widest mb-3">
              {i18n.language.startsWith('hi') ? 'स्मार्ट प्लानिंग। भव्य उत्सव।' : 'Plan Smart. Celebrate Big.'}
            </p>
            <p className="text-xs sm:text-sm text-planova-cream-200/80 max-w-sm leading-relaxed mb-6">
              {t('footer.desc', 'Craft extraordinary celebrations with AI-driven precision and cultural elegance. Plan smart. Celebrate big.')}
            </p>
            <div className="flex items-center gap-3 text-planova-cream-200">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-planova-brown-800 flex items-center justify-center hover:bg-planova-rose hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-planova-brown-800 flex items-center justify-center hover:bg-planova-rose hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-planova-brown-800 flex items-center justify-center hover:bg-planova-rose hover:text-white transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-planova-brown-800 flex items-center justify-center hover:bg-planova-rose hover:text-white transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-planova-cream-300 mb-4">
              {t('footer.quickLinks', 'Quick Links')}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-planova-cream-200/80">
              <li>
                <a href="/#how-it-works" className="hover:text-planova-rose transition-colors">
                  {t('nav.howItWorks', 'How it Works')}
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-planova-rose transition-colors">
                  {t('nav.features', 'Features')}
                </a>
              </li>
              <li>
                <a href="/#categories" className="hover:text-planova-rose transition-colors">
                  {t('nav.categories', 'Event Categories')}
                </a>
              </li>
              <li>
                <a href="/#nova-ai" className="hover:text-planova-rose transition-colors">
                  {t('nav.aiNova', 'NOVA AI')}
                </a>
              </li>
              <li>
                <a href="/#about" className="hover:text-planova-rose transition-colors">
                  {t('nav.about', 'About PLANOVA')}
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-planova-rose transition-colors">
                  {t('nav.faq', 'FAQ')}
                </a>
              </li>
              <li>
                <a href="/#contact" className="hover:text-planova-rose transition-colors">
                  {t('nav.contact', 'Contact Us')}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Event Types */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-planova-cream-300 mb-4">
              {t('footer.eventTypes', 'Celebration Types')}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-planova-cream-200/80">
              <li>
                <a href="/#categories" className="hover:text-planova-rose transition-colors">
                  {t('categories.wedding', 'Weddings & Vivah')}
                </a>
              </li>
              <li>
                <a href="/#categories" className="hover:text-planova-rose transition-colors">
                  {t('categories.personal', 'Personal & Birthdays')}
                </a>
              </li>
              <li>
                <a href="/#categories" className="hover:text-planova-rose transition-colors">
                  {t('categories.religious', 'Religious & Pujas')}
                </a>
              </li>
              <li>
                <a href="/#categories" className="hover:text-planova-rose transition-colors">
                  {t('categories.family', 'Family Milestones')}
                </a>
              </li>
              <li>
                <a href="/#categories" className="hover:text-planova-rose transition-colors">
                  {t('categories.college', 'College Fests & Youth')}
                </a>
              </li>
              <li>
                <a href="/#categories" className="hover:text-planova-rose transition-colors">
                  {t('categories.professional', 'Corporate & Galas')}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Location */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-planova-cream-300 mb-4">
              {t('contact.badge', 'Experience Centre')}
            </h4>
            <div className="space-y-3 text-xs sm:text-sm text-planova-cream-200/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-planova-olive shrink-0 mt-0.5" />
                <span>Cyber City, Gurugram, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-planova-olive shrink-0" />
                <span>support@planova.ai</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-planova-olive shrink-0" />
                <span>+91 800-PLANOVA</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-planova-cream-200/70">
          <p>{t('footer.copyright', { year: currentYear, defaultValue: `© ${currentYear} PLANOVA. All rights reserved.` })}</p>
          <div className="flex items-center gap-6">
            <a href="#privacy" className="hover:text-planova-cream-100 transition-colors">
              {t('footer.privacy', 'Privacy Policy')}
            </a>
            <a href="#terms" className="hover:text-planova-cream-100 transition-colors">
              {t('footer.terms', 'Terms of Service')}
            </a>
            <a href="#security" className="hover:text-planova-cream-100 transition-colors">
              {t('footer.security', 'Security & Zero-Cost Architecture')}
            </a>
          </div>
          <p className="flex items-center gap-1.5 text-planova-cream-200/80">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-planova-rose fill-planova-rose inline" />
            <span>for grand celebrations</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
