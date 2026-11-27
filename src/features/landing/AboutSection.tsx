import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Card } from '../../components/ui/Card';
import { Sparkles, Compass, ShieldCheck, HeartHandshake } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const { t } = useTranslation();

  const pillars = [
    {
      icon: HeartHandshake,
      title: t('about.pillars.p1Title'),
      desc: t('about.pillars.p1Desc'),
      color: 'text-planova-rose',
      bgColor: 'bg-planova-rose/15',
    },
    {
      icon: Compass,
      title: t('about.pillars.p2Title'),
      desc: t('about.pillars.p2Desc'),
      color: 'text-planova-olive',
      bgColor: 'bg-planova-olive/20',
    },
    {
      icon: ShieldCheck,
      title: t('about.pillars.p3Title'),
      desc: t('about.pillars.p3Desc'),
      color: 'text-planova-brown',
      bgColor: 'bg-planova-cream-300',
    },
  ];

  return (
    <section id="about" className="py-20 lg:py-28 bg-[#FFFDF9] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Story and Mission */}
          <div className="lg:col-span-6">
            <SectionHeading
              align="left"
              badge={t('about.badge')}
              badgeVariant="olive"
              title={t('about.title')}
              className="mb-8"
            />
            <p className="text-base sm:text-lg text-planova-brown/80 leading-relaxed mb-6 font-light">
              {t('about.story')}
            </p>
            <p className="text-base sm:text-lg text-planova-brown font-medium leading-relaxed mb-8 p-4 rounded-2xl bg-planova-cream-100/90 border-l-4 border-planova-rose">
              {t('about.mission')}
            </p>

            <div className="flex items-center gap-4 text-xs font-semibold text-planova-brown/70">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-planova-rose" />
                <span>Modern Spatial Tech</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-planova-olive" />
                <span>Bilingual Native Experience</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-planova-brown" />
                <span>Zero Compromise Security</span>
              </div>
            </div>
          </div>

          {/* Right Column: 3 Core Pillars */}
          <div className="lg:col-span-6 space-y-5">
            {pillars.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={i}
                  variant="cream"
                  className="flex items-start gap-4 p-6 border border-planova-cream-300 hover:border-planova-rose/50"
                >
                  <div className={`w-12 h-12 rounded-2xl ${pillar.bgColor} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-6 h-6 ${pillar.color}`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-bold text-planova-brown mb-1.5">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-planova-brown/75 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
