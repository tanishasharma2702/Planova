import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, ArrowRight, Box, Calendar, Users, IndianRupee, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

interface HeroSectionProps {
  onStartPlanning: () => void;
  onExploreThemes: () => void;
  onExploreDemo?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartPlanning,
  onExploreThemes,
  onExploreDemo,
}) => {
  const { t, i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  return (
    <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
      {/* Background radial gradients in warm brand colors */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-planova-cream-300/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-10 right-0 w-[30rem] h-[30rem] bg-planova-pink/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-planova-olive/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline and Call-To-Action */}
          <div className="lg:col-span-7 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 mb-6">
              <Badge variant="olive" size="md">
                <Sparkles className="w-3.5 h-3.5 text-planova-brown" />
                <span>{t('hero.badge')}</span>
              </Badge>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-bold text-planova-brown tracking-tight leading-[1.1] mb-6">
              {t('hero.headline')}{' '}
              <span className="text-planova-rose italic font-serif block sm:inline">
                {t('hero.headlineAccent')}
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg lg:text-xl text-planova-brown/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-8">
              {t('hero.subheadline')}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-4 mb-10">
              <Button
                variant="primary"
                size="lg"
                onClick={onStartPlanning}
                className="w-full sm:w-auto px-8 shadow-rose-glow text-base font-semibold"
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                {t('hero.ctaStart')}
              </Button>
              {onExploreDemo && (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={onExploreDemo}
                  className="w-full sm:w-auto px-7 bg-planova-olive/30 hover:bg-planova-olive/50 text-planova-brown border border-planova-olive/60 font-semibold shadow-sm"
                  leftIcon={<Sparkles className="w-5 h-5 text-planova-brown" />}
                >
                  {isHi ? 'एक्सप्लोर प्लानोवा डेमो' : 'Explore PLANOVA Demo'}
                </Button>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={onExploreThemes}
                className="w-full sm:w-auto px-7 border-planova-brown/30 text-planova-brown hover:bg-planova-cream/50"
                leftIcon={<Box className="w-5 h-5 text-planova-rose" />}
              >
                {t('hero.ctaExplore')}
              </Button>
            </div>

            {/* Trust Metric */}
            <div className="flex items-center justify-center lg:justify-start gap-3 text-xs sm:text-sm font-medium text-planova-brown/70">
              <div className="flex -space-x-2">
                <div className="w-7 h-7 rounded-full bg-planova-rose text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  R
                </div>
                <div className="w-7 h-7 rounded-full bg-planova-olive text-planova-brown text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  A
                </div>
                <div className="w-7 h-7 rounded-full bg-planova-brown text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  S
                </div>
                <div className="w-7 h-7 rounded-full bg-planova-cream-400 text-planova-brown text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  M
                </div>
              </div>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-planova-olive fill-planova-olive/30 inline" />
                <span>{t('hero.trustCount')}</span>
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Event Blueprint Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Outer Glow Card */}
              <div className="rounded-3xl p-1 bg-gradient-to-tr from-planova-rose via-planova-cream-300 to-planova-olive shadow-2xl">
                <div className="bg-white/95 backdrop-blur-md rounded-[22px] p-6 sm:p-7 border border-white/60">
                  {/* Top Live Pill */}
                  <div className="flex items-center justify-between pb-4 border-b border-planova-cream-200">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-xs font-bold uppercase tracking-wider text-planova-brown/70">
                        Live 3D Event Studio
                      </span>
                    </div>
                    <Badge variant="rose" size="sm">
                      Jaipur Palace Sangeet
                    </Badge>
                  </div>

                  {/* Simulated Visual 3D Stage Preview */}
                  <div className="relative my-4 h-48 rounded-2xl bg-gradient-to-b from-[#3D220E] to-[#1F1106] overflow-hidden p-4 flex flex-col justify-between text-white shadow-inner">
                    <div className="flex justify-between items-start">
                      <span className="text-[11px] font-medium tracking-wide uppercase px-2.5 py-1 rounded-md bg-white/20 backdrop-blur-sm">
                        Theme: Royal Mughal Marigold
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-planova-rose/90">
                        Interactive 3D
                      </span>
                    </div>

                    {/* Stage visual elements */}
                    <div className="text-center py-2">
                      <div className="inline-block p-2 rounded-full bg-white/10 backdrop-blur-md mb-1">
                        <Box className="w-7 h-7 text-planova-cream animate-bounce" />
                      </div>
                      <p className="text-xs text-planova-cream-200 font-serif italic">
                        Real-time Spatial Stage & Mandap Lighting
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-white/80 pt-2 border-t border-white/10">
                      <span>Lighting: Warm Gold 3200K</span>
                      <span>Seating: 450 Capacity</span>
                    </div>
                  </div>

                  {/* Event Detail Metrics */}
                  <div className="grid grid-cols-3 gap-2.5 my-4">
                    <div className="p-2.5 rounded-xl bg-planova-cream-100/80 border border-planova-cream-300 text-center">
                      <Calendar className="w-4 h-4 text-planova-brown mx-auto mb-1" />
                      <span className="text-[10px] text-planova-brown/60 block uppercase font-semibold">
                        Date
                      </span>
                      <span className="text-xs font-bold text-planova-brown">
                        18 Dec 2026
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-planova-cream-100/80 border border-planova-cream-300 text-center">
                      <Users className="w-4 h-4 text-planova-rose mx-auto mb-1" />
                      <span className="text-[10px] text-planova-brown/60 block uppercase font-semibold">
                        Guests
                      </span>
                      <span className="text-xs font-bold text-planova-brown">
                        450 Invited
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-planova-cream-100/80 border border-planova-cream-300 text-center">
                      <IndianRupee className="w-4 h-4 text-planova-olive mx-auto mb-1" />
                      <span className="text-[10px] text-planova-brown/60 block uppercase font-semibold">
                        Budget
                      </span>
                      <span className="text-xs font-bold text-planova-brown">
                        ₹18.5 Lakh
                      </span>
                    </div>
                  </div>

                  {/* AI Assistant NOVA Snippet */}
                  <div className="p-3 rounded-xl bg-planova-pink/15 border border-planova-pink/40 flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-planova-rose text-white flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-planova-brown block">
                        NOVA AI Suggestion:
                      </span>
                      <p className="text-[11px] text-planova-brown/80 leading-snug">
                        “Sangeet entry scheduled at 7:30 PM. Live Dhol troupe and mocktail welcome bar confirmed.”
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-5 -right-3 sm:-right-6 bg-white rounded-2xl p-3 shadow-warm-lg border border-planova-cream-300 flex items-center gap-3 animate-float-slow">
                <div className="w-9 h-9 rounded-xl bg-planova-olive/30 flex items-center justify-center text-planova-brown-900">
                  <Sparkles className="w-5 h-5 text-planova-brown" />
                </div>
                <div>
                  <span className="text-xs font-bold text-planova-brown block">
                    {t('hero.stats.aiTimeLabel')}
                  </span>
                  <span className="text-xs text-planova-rose font-semibold">
                    {t('hero.stats.aiTime')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="mt-16 sm:mt-24 pt-10 border-t border-planova-cream-300/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-planova-cream-200">
            <span className="text-3xl sm:text-4xl font-display font-bold text-planova-brown block">
              {t('hero.stats.events')}
            </span>
            <span className="text-xs sm:text-sm font-medium text-planova-brown/70 mt-1 block">
              {t('hero.stats.eventsLabel')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-planova-cream-200">
            <span className="text-3xl sm:text-4xl font-display font-bold text-planova-rose block">
              {t('hero.stats.satisfaction')}
            </span>
            <span className="text-xs sm:text-sm font-medium text-planova-brown/70 mt-1 block">
              {t('hero.stats.satisfactionLabel')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-planova-cream-200">
            <span className="text-3xl sm:text-4xl font-display font-bold text-planova-brown block">
              {t('hero.stats.themes')}
            </span>
            <span className="text-xs sm:text-sm font-medium text-planova-brown/70 mt-1 block">
              {t('hero.stats.themesLabel')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-planova-cream-200">
            <span className="text-3xl sm:text-4xl font-display font-bold text-planova-olive block">
              {t('hero.stats.aiTime')}
            </span>
            <span className="text-xs sm:text-sm font-medium text-planova-brown/70 mt-1 block">
              {t('hero.stats.aiTimeLabel')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
