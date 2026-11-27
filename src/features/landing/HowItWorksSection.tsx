import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sliders, Cpu, Box, Send } from 'lucide-react';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Card } from '../../components/ui/Card';

export const HowItWorksSection: React.FC = () => {
  const { t } = useTranslation();

  const steps = [
    {
      step: '01',
      icon: Sliders,
      title: t('howItWorks.step1.title'),
      desc: t('howItWorks.step1.desc'),
      highlight: 'Tell NOVA your vision',
    },
    {
      step: '02',
      icon: Cpu,
      title: t('howItWorks.step2.title'),
      desc: t('howItWorks.step2.desc'),
      highlight: 'AI generates timeline & budget',
    },
    {
      step: '03',
      icon: Box,
      title: t('howItWorks.step3.title'),
      desc: t('howItWorks.step3.desc'),
      highlight: 'Real-time 3D decoration preview',
    },
    {
      step: '04',
      icon: Send,
      title: t('howItWorks.step4.title'),
      desc: t('howItWorks.step4.desc'),
      highlight: 'Bespoke invitations & RSVP tracker',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-planova-cream-100/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={t('howItWorks.badge')}
          badgeVariant="rose"
          title={t('howItWorks.title')}
          subtitle={t('howItWorks.subtitle')}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <Card
                key={index}
                variant="default"
                className="relative flex flex-col justify-between h-full bg-white/90 border border-planova-pink/40 hover:border-planova-rose/60 transition-all duration-300"
              >
                <div>
                  {/* Top Step Number & Icon */}
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-display font-bold text-planova-rose/40">
                      {item.step}
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-planova-cream-200 border border-planova-cream-400/80 flex items-center justify-center text-planova-brown shadow-warm-sm">
                      <Icon className="w-6 h-6 text-planova-rose" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold font-display text-planova-brown mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-planova-brown/75 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-planova-cream-200 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-planova-rose uppercase tracking-wider">
                    {item.highlight}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
