import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqItems = t('faq.items', { returnObjects: true }) as Array<{
    q: string;
    a: string;
  }>;

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-20 lg:py-28 bg-planova-cream-100/50 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={t('faq.badge')}
          badgeVariant="olive"
          title={t('faq.title')}
          subtitle={t('faq.subtitle')}
        />

        <div className="space-y-4">
          {Array.isArray(faqItems) &&
            faqItems.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl bg-white border border-planova-pink/40 overflow-hidden transition-all duration-200 shadow-warm-sm"
                >
                  <button
                    onClick={() => toggle(index)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 focus:outline-none hover:bg-planova-cream-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <HelpCircle className="w-5 h-5 text-planova-rose shrink-0" />
                      <span className="font-display font-bold text-base sm:text-lg text-planova-brown">
                        {item.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-planova-brown/60 transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-planova-rose' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-planova-brown/80 leading-relaxed border-t border-planova-cream-200/60 bg-planova-cream-50/30">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </section>
  );
};
