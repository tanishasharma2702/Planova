import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, Calendar, CheckCircle, Sparkles, MapPin, Users, IndianRupee } from 'lucide-react';
import { PlanovaEvent } from '../../types';

interface EventCountdownBannerProps {
  event: PlanovaEvent;
}

export const EventCountdownBanner: React.FC<EventCountdownBannerProps> = ({ event }) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPassed: boolean;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPassed: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      if (!event.date) return;
      const targetDateStr = event.time ? `${event.date}T${event.time}` : `${event.date}T00:00:00`;
      const target = new Date(targetDateStr).getTime();
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true });
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / 1000 / 60) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        setTimeLeft({ days, hours, minutes, seconds, isPassed: false });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [event.date, event.time]);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-planova-brown via-[#8A5223] to-planova-brown text-white p-6 sm:p-8 shadow-warm-lg">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-planova-rose/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-60 h-60 bg-planova-olive/15 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
        {/* Left: Event Details */}
        <div className="flex-1 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-planova-cream-200 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-planova-rose" />
            <span>{event.type}</span>
            <span className="text-white/40">•</span>
            <span>{event.status.toUpperCase()}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-white mb-3">
            {event.name}
          </h1>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-planova-cream-200">
            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl border border-white/10">
              <Calendar className="w-4 h-4 text-planova-rose" />
              <span>{event.date}</span>
              {event.time && <span>• {event.time}</span>}
            </div>

            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl border border-white/10">
              <MapPin className="w-4 h-4 text-planova-rose" />
              <span>{event.location}</span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl border border-white/10">
              <Users className="w-4 h-4 text-planova-rose" />
              <span>{event.guestCount} {isHi ? 'मेहमान' : 'Guests'}</span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl border border-white/10">
              <IndianRupee className="w-4 h-4 text-planova-olive" />
              <span>₹{event.totalBudget?.toLocaleString('en-IN') || 0}</span>
            </div>
          </div>
        </div>

        {/* Right: Live Countdown or Concluded Badge */}
        <div className="shrink-0 w-full sm:w-auto">
          {timeLeft.isPassed ? (
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-planova-olive/40 px-6 py-4 rounded-2xl shadow-warm-md text-center">
              <CheckCircle className="w-8 h-8 text-planova-olive shrink-0" />
              <div className="text-left">
                <span className="text-xs uppercase font-bold tracking-wider text-planova-olive">
                  {isHi ? 'सफलतापूर्वक संपन्न' : 'Celebration Concluded'}
                </span>
                <p className="text-sm font-medium text-planova-cream-100">
                  {isHi ? 'यह उत्सव पूर्ण हो चुका है' : 'Cherished Memories Forever'}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-black/30 backdrop-blur-md border border-white/15 p-4 rounded-2xl shadow-warm-md">
              <div className="flex items-center gap-2 mb-2 justify-center lg:justify-start text-xs font-semibold uppercase tracking-wider text-planova-cream-200">
                <Clock className="w-3.5 h-3.5 text-planova-rose animate-pulse" />
                <span>{isHi ? 'शुभ मुहूर्त में शेष समय' : 'Live Countdown to Celebration'}</span>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                <div className="bg-white/10 rounded-xl p-2 sm:p-3 min-w-[55px] sm:min-w-[70px] border border-white/10">
                  <span className="block text-xl sm:text-3xl font-display font-bold text-white">
                    {timeLeft.days}
                  </span>
                  <span className="text-[10px] sm:text-xs text-planova-cream-300 font-semibold uppercase tracking-wider">
                    {isHi ? 'दिन' : 'Days'}
                  </span>
                </div>

                <div className="bg-white/10 rounded-xl p-2 sm:p-3 min-w-[55px] sm:min-w-[70px] border border-white/10">
                  <span className="block text-xl sm:text-3xl font-display font-bold text-white">
                    {timeLeft.hours.toString().padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs text-planova-cream-300 font-semibold uppercase tracking-wider">
                    {isHi ? 'घंटे' : 'Hours'}
                  </span>
                </div>

                <div className="bg-white/10 rounded-xl p-2 sm:p-3 min-w-[55px] sm:min-w-[70px] border border-white/10">
                  <span className="block text-xl sm:text-3xl font-display font-bold text-white">
                    {timeLeft.minutes.toString().padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs text-planova-cream-300 font-semibold uppercase tracking-wider">
                    {isHi ? 'मिनट' : 'Mins'}
                  </span>
                </div>

                <div className="bg-white/10 rounded-xl p-2 sm:p-3 min-w-[55px] sm:min-w-[70px] border border-white/10 ring-1 ring-planova-rose/50">
                  <span className="block text-xl sm:text-3xl font-display font-bold text-planova-pink">
                    {timeLeft.seconds.toString().padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs text-planova-pink font-semibold uppercase tracking-wider">
                    {isHi ? 'सेकंड' : 'Secs'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
