import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  RefreshCw,
  PieChart,
  Users,
  Clock,
  ShieldCheck,
  Lightbulb,
} from 'lucide-react';
import { PlanovaEvent, ExpenseItem, GuestItem, TaskItem, TimelineActivity } from '../../types';
import { generateEventAiInsights, EventAiInsights } from '../../services/geminiService';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

interface EventInsightsTabProps {
  event: PlanovaEvent;
  expenses: ExpenseItem[];
  guests: GuestItem[];
  tasks: TaskItem[];
  timeline: TimelineActivity[];
}

export const EventInsightsTab: React.FC<EventInsightsTabProps> = ({
  event,
  expenses,
  guests,
  tasks,
  timeline,
}) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [insights, setInsights] = useState<EventAiInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateEventAiInsights(
        {
          name: event.name,
          type: event.type,
          date: event.date,
          totalBudget: event.totalBudget || 0,
          guestCount: event.guestCount || 0,
          location: event.location,
        },
        expenses,
        guests,
        tasks,
        timeline,
        isHi ? 'hi' : 'en'
      );
      setInsights(data);
    } catch (err: any) {
      setError(err?.message || (isHi ? 'एआई विश्लेषण करने में विफल।' : 'Failed to generate AI insights audit.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro & Trigger Banner */}
      <Card className="p-6 bg-gradient-to-br from-planova-brown via-[#8A5223] to-planova-brown text-white shadow-warm-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-planova-cream-200 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-planova-rose" />
              <span>{isHi ? 'NOVA एआई इंटेलिजेंस ऑडिट' : 'NOVA AI Event Health Audit'}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-white mb-1">
              {isHi ? 'वास्तविक डेटा आधारित स्मार्ट सुझाव' : 'Real-Time Celebration Intelligence'}
            </h3>
            <p className="text-xs sm:text-sm text-planova-cream-200/90 max-w-xl">
              {isHi
                ? 'NOVA आपके बजट, लंबित कार्यों, आमंत्रित मेहमानों और शेड्यूल का गहन विश्लेषण करके कमियों और बचत के अवसरों की पहचान करती है।'
                : 'NOVA evaluates your real budget commitments, pending milestones, guest RSVPs, and schedule to catch bottlenecks before they occur.'}
            </p>
          </div>

          <Button
            variant="primary"
            onClick={handleRunAudit}
            disabled={loading}
            className="shrink-0 bg-white text-planova-brown hover:bg-planova-cream-100 font-bold text-xs py-3 px-5 shadow-warm-md flex items-center gap-2"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-planova-rose" />
            ) : (
              <Sparkles className="w-4 h-4 text-planova-rose" />
            )}
            <span>{insights ? (isHi ? 'पुनः विश्लेषण करें' : 'Re-Run Audit') : (isHi ? 'एआई ऑडिट शुरू करें' : 'Run AI Audit Now')}</span>
          </Button>
        </div>
      </Card>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 text-red-700 text-xs border border-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-12 h-12 border-4 border-planova-rose/30 border-t-planova-rose rounded-full animate-spin" />
          <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100">
            {isHi ? 'NOVA आपके इवेंट रिकॉर्ड्स का विश्लेषण कर रही है...' : 'Auditing event parameters with Gemini AI...'}
          </h4>
          <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted max-w-sm">
            {isHi
              ? 'बजट उपयोग, समय-सारणी के टकराव और मेहमानों की उपस्थिति की समीक्षा की जा रही है।'
              : 'Synthesizing budget commitments, overdue tasks, RSVP trends, and schedule conflicts.'}
          </p>
        </div>
      )}

      {!loading && !insights && !error && (
        <Card className="p-10 text-center border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border">
          <ShieldCheck className="w-12 h-12 mx-auto text-planova-rose/50 mb-3" />
          <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100 mb-1">
            {isHi ? 'अभी तक कोई ऑडिट नहीं हुआ है' : 'No Audit Generated Yet'}
          </h4>
          <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted max-w-md mx-auto mb-4">
            {isHi
              ? 'ऊपर दिए गए "एआई ऑडिट शुरू करें" बटन पर क्लिक करके अपने इवेंट की तैयारी, संभावित जोखिमों और विशेषज्ञ सलाह का विवरण प्राप्त करें।'
              : 'Click "Run AI Audit Now" to get a comprehensive health rating, risk assessment, and actionable next steps.'}
          </p>
          <Button variant="primary" size="sm" onClick={handleRunAudit} className="text-xs">
            {isHi ? '✨ विश्लेषण प्रारंभ करें' : '✨ Start AI Health Audit'}
          </Button>
        </Card>
      )}

      {!loading && insights && (
        <div className="space-y-6">
          {/* Health Score & Summary Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/60 dark:text-planova-dark-muted mb-2">
                {isHi ? 'इवेंट तत्परता स्कोर' : 'Overall Health Score'}
              </span>
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-planova-cream-200 dark:text-planova-dark-border"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={
                      insights.score >= 80 ? 'text-planova-olive' : insights.score >= 60 ? 'text-amber-500' : 'text-red-500'
                    }
                    strokeDasharray={`${insights.score}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
                    {insights.score}
                  </span>
                  <span className="text-[10px] text-planova-brown/60 font-semibold">/ 100</span>
                </div>
              </div>

              <span
                className={`mt-2 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  insights.overallHealth === 'excellent'
                    ? 'bg-green-100 text-green-700'
                    : insights.overallHealth === 'good'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {insights.overallHealth}
              </span>
            </Card>

            <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border md:col-span-2 flex flex-col justify-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-planova-rose mb-1 block">
                {isHi ? 'कार्यकारी सारांश' : 'Executive AI Summary'}
              </span>
              <p className="text-sm font-medium text-planova-brown dark:text-planova-cream-100 leading-relaxed mb-4">
                {insights.executiveSummary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border text-xs">
                <div>
                  <span className="font-bold text-planova-brown dark:text-planova-cream-200 flex items-center gap-1.5 mb-1">
                    <PieChart className="w-3.5 h-3.5 text-planova-olive" />
                    <span>{isHi ? 'बजट अवलोकन' : 'Budget Observation'}</span>
                  </span>
                  <p className="text-planova-brown/70 dark:text-planova-dark-muted">
                    {insights.budgetObservation}
                  </p>
                </div>

                <div>
                  <span className="font-bold text-planova-brown dark:text-planova-cream-200 flex items-center gap-1.5 mb-1">
                    <Users className="w-3.5 h-3.5 text-planova-rose" />
                    <span>{isHi ? 'RSVP अवलोकन' : 'Guest RSVP Readiness'}</span>
                  </span>
                  <p className="text-planova-brown/70 dark:text-planova-dark-muted">
                    {insights.guestRsvpObservation}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Urgent Risks & Actionable Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Urgent Risks */}
            <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100">
                  {isHi ? 'प्रमुख जोखिम व ध्यान देने योग्य बिंदु' : 'Urgent Risks & Bottlenecks'}
                </h4>
              </div>

              {insights.urgentRisks?.length === 0 ? (
                <p className="text-xs text-green-700 font-medium p-3 bg-green-50 rounded-xl">
                  {isHi ? 'कोई महत्वपूर्ण जोखिम नहीं मिला! आपकी योजना सही दिशा में है।' : 'No critical risks detected! Your planning is on track.'}
                </p>
              ) : (
                <ul className="space-y-2">
                  {insights.urgentRisks.map((risk, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-xl bg-red-50/60 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-start gap-2"
                    >
                      <span className="w-4 h-4 rounded-full bg-red-200 text-red-800 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        !
                      </span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Actionable Recommendations */}
            <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-5 h-5 text-planova-olive" />
                <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100">
                  {isHi ? 'अनुशंसित कदम (Action Steps)' : 'High-Impact Action Steps'}
                </h4>
              </div>

              <ul className="space-y-2">
                {insights.actionableRecommendations?.map((rec, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-xl bg-planova-cream-100/70 dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border text-xs text-planova-brown/90 dark:text-planova-dark-text flex items-start gap-2"
                  >
                    <span className="w-4 h-4 rounded-full bg-planova-rose/20 text-planova-rose flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
