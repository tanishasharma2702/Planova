import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Card } from '../../components/ui/Card';
import { Check, X } from 'lucide-react';

export const WhyChooseSection: React.FC = () => {
  const { t } = useTranslation();

  const comparisonPoints = t('whyUs.points', { returnObjects: true }) as Array<{
    feature: string;
    planova: string;
    traditional: string;
  }>;

  return (
    <section className="py-20 lg:py-28 bg-[#FFFDF9] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={t('whyUs.badge')}
          badgeVariant="rose"
          title={t('whyUs.title')}
          subtitle={t('whyUs.subtitle')}
        />

        <div className="max-w-4xl mx-auto">
          <Card
            variant="default"
            className="p-0 overflow-hidden border-2 border-planova-cream-300 shadow-warm-lg"
          >
            {/* Table Header */}
            <div className="grid grid-cols-12 bg-planova-brown text-planova-cream-100 p-4 sm:p-6 font-display font-bold text-sm sm:text-base">
              <div className="col-span-4 sm:col-span-4">Capability</div>
              <div className="col-span-4 sm:col-span-4 text-planova-rose font-bold flex items-center gap-1.5">
                <span>PLANOVA</span>
                <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-planova-rose text-white font-sans hidden sm:inline">
                  AI-Powered
                </span>
              </div>
              <div className="col-span-4 sm:col-span-4 text-planova-cream-300/80 font-normal">
                {t('whyUs.traditionalTitle')}
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-planova-cream-200">
              {Array.isArray(comparisonPoints) &&
                comparisonPoints.map((row, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-12 p-4 sm:p-5 text-xs sm:text-sm items-center hover:bg-planova-cream-50/60 transition-colors"
                  >
                    <div className="col-span-4 sm:col-span-4 font-bold text-planova-brown pr-2">
                      {row.feature}
                    </div>

                    <div className="col-span-4 sm:col-span-4 pr-2">
                      <div className="flex items-start gap-2 text-planova-brown font-medium">
                        <Check className="w-4 h-4 text-planova-olive shrink-0 mt-0.5" />
                        <span className="leading-snug">{row.planova}</span>
                      </div>
                    </div>

                    <div className="col-span-4 sm:col-span-4 text-planova-brown/60">
                      <div className="flex items-start gap-2">
                        <X className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <span className="leading-snug">{row.traditional}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};
