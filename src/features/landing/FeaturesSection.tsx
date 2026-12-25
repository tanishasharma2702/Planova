import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sparkles,
  Box,
  Mail,
  Users,
  PieChart,
  CheckSquare,
  ArrowUpRight,
} from 'lucide-react';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Card } from '../../components/ui/Card';

interface FeaturesSectionProps {
  onSelectFeature: (featureName: string) => void;
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({ onSelectFeature }) => {
  const { t } = useTranslation();

  const features = [
    {
      id: 'ai-planner',
      icon: Sparkles,
      title: t('features.aiPlanner.title'),
      desc: t('features.aiPlanner.desc'),
      tag: 'Gemini 2.5 Powered',
      tagColor: 'bg-planova-rose/15 text-planova-rose',
      actionText: 'Plan with NOVA',
    },
    {
      id: 'theme-3d',
      icon: Box,
      title: t('features.theme3d.title'),
      desc: t('features.theme3d.desc'),
      tag: 'Three.js Spatial Studio',
      tagColor: 'bg-planova-olive/25 text-planova-brown-900',
      actionText: 'Launch 3D Preview',
    },
    {
      id: 'invitations',
      icon: Mail,
      title: t('features.invitation.title'),
      desc: t('features.invitation.desc'),
      tag: 'PDF / PNG Export',
      tagColor: 'bg-planova-cream-300 text-planova-brown',
      actionText: 'Design E-Invite',
    },
    {
      id: 'guests',
      icon: Users,
      title: t('features.guests.title'),
      desc: t('features.guests.desc'),
      tag: 'Real-time RSVPs',
      tagColor: 'bg-planova-pink/25 text-planova-rose-900',
      actionText: 'Manage Guest List',
    },
    {
      id: 'budget',
      icon: PieChart,
      title: t('features.budget.title'),
      desc: t('features.budget.desc'),
      tag: 'Smart Expense Analytics',
      tagColor: 'bg-planova-rose/15 text-planova-rose',
      actionText: 'Optimize Budget',
    },
    {
      id: 'checklist',
      icon: CheckSquare,
      title: t('features.checklist.title'),
      desc: t('features.checklist.desc'),
      tag: 'Milestone Timelines',
      tagColor: 'bg-planova-olive/25 text-planova-brown-900',
      actionText: 'View Task Schedules',
    },
  ];

  return (
    <section id="features" className="py-20 lg:py-28 bg-planova-cream-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={t('features.badge')}
          badgeVariant="olive"
          title={t('features.title')}
          subtitle={t('features.subtitle')}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.id}
                variant="default"
                className="flex flex-col justify-between h-full bg-white/95 border border-planova-pink/40 hover:border-planova-rose/60 transition-all duration-300 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-planova-cream-100 border border-planova-cream-300 flex items-center justify-center text-planova-rose group-hover:bg-planova-rose group-hover:text-white transition-colors duration-200 shadow-warm-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${feature.tagColor}`}>
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-display font-bold text-planova-brown mb-3 group-hover:text-planova-rose transition-colors">
                    {feature.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-planova-brown/75 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-planova-cream-200">
                  <button
                    onClick={() => onSelectFeature(feature.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-planova-rose hover:text-planova-brown transition-colors group-hover:translate-x-1 duration-200"
                  >
                    <span>{feature.actionText}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
