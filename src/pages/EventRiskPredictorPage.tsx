import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldAlert,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Save,
  Clock,
  IndianRupee,
  Users,
  Briefcase,
  CheckSquare,
  CloudRain,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { generateEventRiskAssessment } from '../services/geminiService';
import {
  getRiskAssessmentByEvent,
  saveRiskAssessment,
  getEventsByUser,
  getExpensesByEvent,
  getTasksByEvent,
  getGuestsByEvent,
  getVendorsByEvent,
} from '../services/dataService';
import {
  EventRiskAssessment,
  RiskFactor,
  PlanovaEvent,
  ExpenseItem,
  TaskItem,
  GuestItem,
  VendorItem,
} from '../types';
import {
  DEMO_RISK_ASSESSMENT,
  DEMO_EVENT,
  DEMO_EXPENSES,
  DEMO_TASKS,
  DEMO_GUESTS,
  DEMO_VENDORS,
  DEMO_EVENT_ID,
} from '../data/demoData';

export const EventRiskPredictorPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [userEvents, setUserEvents] = useState<PlanovaEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [activeEvent, setActiveEvent] = useState<PlanovaEvent | null>(null);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [vendors, setVendors] = useState<VendorItem[]>([]);

  const [assessment, setAssessment] = useState<EventRiskAssessment | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((events) => {
        const list = events.length > 0 ? events : [DEMO_EVENT];
        setUserEvents(list);
        const curEvent = list[0];
        setSelectedEventId(curEvent.id);
        setActiveEvent(curEvent);

        Promise.all([
          getExpensesByEvent(curEvent.id, user.uid),
          getTasksByEvent(curEvent.id, user.uid),
          getGuestsByEvent(curEvent.id, user.uid),
          getVendorsByEvent(curEvent.id, user.uid),
          getRiskAssessmentByEvent(curEvent.id),
        ]).then(([exp, tsk, gst, vnd, rsk]) => {
          setExpenses(exp.length > 0 ? exp : DEMO_EXPENSES);
          setTasks(tsk.length > 0 ? tsk : DEMO_TASKS);
          setGuests(gst.length > 0 ? gst : DEMO_GUESTS);
          setVendors(vnd.length > 0 ? vnd : DEMO_VENDORS);

          if (rsk) {
            setAssessment(rsk);
          } else if (isDemoMode || curEvent.id === DEMO_EVENT_ID) {
            setAssessment(DEMO_RISK_ASSESSMENT);
          }
        });
      });
    }
  }, [user, isDemoMode]);

  const handleRecalculate = async () => {
    if (!activeEvent) return;
    setIsCalculating(true);
    setSaveSuccess(false);

    try {
      const res = await generateEventRiskAssessment(
        activeEvent,
        expenses,
        tasks,
        guests,
        isHi ? 'hi' : 'en'
      );
      setAssessment(res.assessment);
      setIsFallback(res.isFallback);
    } catch (err) {
      console.error(err);
      setAssessment(DEMO_RISK_ASSESSMENT);
      setIsFallback(true);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleToggleTask = (riskId: string, taskId: string) => {
    if (!assessment) return;

    const updatedRisks = assessment.risks.map((risk) => {
      if (risk.id === riskId) {
        const updatedTasks = risk.contingencyTasks.map((t) =>
          t.id === taskId ? { ...t, isResolved: !t.isResolved } : t
        );
        const allResolved = updatedTasks.every((t) => t.isResolved);
        return {
          ...risk,
          contingencyTasks: updatedTasks,
          isMitigated: allResolved,
        };
      }
      return risk;
    });

    // Recompute score dynamically
    const mitigatedCount = updatedRisks.filter((r) => r.isMitigated).length;
    const bonus = mitigatedCount * 4;
    const baseScore = 75;
    const newScore = Math.min(98, baseScore + bonus);

    const newAssessment: EventRiskAssessment = {
      ...assessment,
      overallScore: newScore,
      readinessLevel: newScore >= 80 ? 'Event Ready' : newScore >= 60 ? 'Moderate Risk' : 'High Risk',
      risks: updatedRisks,
      contingencyChecklistSummary: {
        total: updatedRisks.reduce((s, r) => s + r.contingencyTasks.length, 0),
        resolved: updatedRisks.reduce(
          (s, r) => s + r.contingencyTasks.filter((t) => t.isResolved).length,
          0
        ),
      },
    };

    setAssessment(newAssessment);
  };

  const handleSave = async () => {
    if (!assessment) return;
    await saveRiskAssessment({ ...assessment, eventId: selectedEventId });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const totalSpent = expenses.reduce((s, x) => s + (x.actualCost || x.estimatedCost || 0), 0);
  const totalBudget = activeEvent?.totalBudget || 1850000;
  const taskProgress = tasks.length > 0
    ? Math.round((tasks.filter((t) => t.isCompleted || t.status === 'Completed').length / tasks.length) * 100)
    : 70;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-planova-cream-200 via-planova-pink/30 to-planova-cream-100 border border-planova-rose/30 shadow-warm-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-planova-rose/15 text-planova-rose text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{isHi ? 'एआई रिस्क प्रेडिक्टर व आकस्मिक योजना' : 'AI Event Risk Predictor'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
            {isHi ? 'इवेंट तत्परता व जोखिम मूल्यांकन' : 'Event Health & Contingency Predictor'}
          </h1>
          <p className="text-xs sm:text-sm text-planova-brown/80 dark:text-planova-dark-muted max-w-2xl leading-relaxed">
            {isHi
              ? 'बजट ओवररन, मौसम संबंधी अनिश्चितताओं, वेंडर देरी और क्षमता की रियल-टाइम एआई समीक्षा।'
              : 'Multi-factor risk auditing that continuously analyzes budget commitments, vendor confirmations, task burn-down, and winter weather contingencies.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="md"
            onClick={handleRecalculate}
            isLoading={isCalculating}
            leftIcon={<RefreshCw className="w-4 h-4" />}
            className="border-planova-brown/30 text-planova-brown hover:bg-planova-cream-100"
          >
            {isHi ? 'पुनर्गणना करें' : 'Recalculate Risk'}
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleSave}
            leftIcon={<Save className="w-4 h-4" />}
            className="shadow-rose-glow"
          >
            {saveSuccess ? (isHi ? 'सहेजा गया!' : 'Saved!') : isHi ? 'सहेजें' : 'Save Audit'}
          </Button>
        </div>
      </div>

      {/* Real Event Vital Meters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card variant="cream" className="p-4 border border-planova-cream-300">
          <div className="flex items-center gap-2 text-xs text-planova-brown/70 font-semibold mb-1">
            <IndianRupee className="w-4 h-4 text-planova-rose" />
            <span>Budget Utilized</span>
          </div>
          <strong className="text-lg font-bold font-mono text-planova-brown block">
            ₹{totalSpent.toLocaleString('en-IN')}
          </strong>
          <span className="text-[10px] text-planova-brown/60">
            Of ₹{totalBudget.toLocaleString('en-IN')} ({Math.round((totalSpent / totalBudget) * 100)}%)
          </span>
        </Card>

        <Card variant="cream" className="p-4 border border-planova-cream-300">
          <div className="flex items-center gap-2 text-xs text-planova-brown/70 font-semibold mb-1">
            <CheckSquare className="w-4 h-4 text-planova-olive" />
            <span>Task Completion</span>
          </div>
          <strong className="text-lg font-bold font-mono text-planova-brown block">
            {taskProgress}%
          </strong>
          <span className="text-[10px] text-planova-brown/60">
            {tasks.filter((t) => t.isCompleted || t.status === 'Completed').length} of {tasks.length} tasks
          </span>
        </Card>

        <Card variant="cream" className="p-4 border border-planova-cream-300">
          <div className="flex items-center gap-2 text-xs text-planova-brown/70 font-semibold mb-1">
            <Users className="w-4 h-4 text-purple-600" />
            <span>RSVP Headcount</span>
          </div>
          <strong className="text-lg font-bold font-mono text-planova-brown block">
            {guests.filter((g) => g.rsvpStatus === 'Accepted' || g.rsvpStatus === 'Attending').length} Confirmed
          </strong>
          <span className="text-[10px] text-planova-brown/60">
            Of {guests.length} guest invites
          </span>
        </Card>

        <Card variant="cream" className="p-4 border border-planova-cream-300">
          <div className="flex items-center gap-2 text-xs text-planova-brown/70 font-semibold mb-1">
            <Briefcase className="w-4 h-4 text-amber-600" />
            <span>Vendor Bookings</span>
          </div>
          <strong className="text-lg font-bold font-mono text-planova-brown block">
            {vendors.filter((v) => v.status === 'Confirmed').length} / {vendors.length}
          </strong>
          <span className="text-[10px] text-planova-brown/60">Key contracts locked</span>
        </Card>
      </div>

      {/* Main Readiness Gauge & Overview Card */}
      {assessment && (
        <Card variant="default" className="p-6 sm:p-8 dark:bg-planova-dark-card border border-planova-cream-300 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-planova-cream-200">
            {/* Score Radial Indicator */}
            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 rounded-full border-8 border-emerald-500/20 flex flex-col items-center justify-center bg-white shadow-warm-sm shrink-0">
                <span className="text-2xl font-bold font-mono text-planova-brown">
                  {assessment.overallScore}
                </span>
                <span className="text-[10px] text-planova-brown/60 uppercase font-bold">/ 100</span>
              </div>
              <div>
                <Badge
                  variant={
                    assessment.readinessLevel === 'Event Ready'
                      ? 'olive'
                      : assessment.readinessLevel === 'Moderate Risk'
                      ? 'cream'
                      : 'rose'
                  }
                  size="md"
                >
                  {assessment.readinessLevel}
                </Badge>
                <h2 className="text-lg font-bold text-planova-brown dark:text-planova-cream-100 mt-1">
                  Overall Celebration Health Status
                </h2>
                <p className="text-xs text-planova-brown/70 max-w-md">
                  Contingency checklist: {assessment.contingencyChecklistSummary.resolved} of {assessment.contingencyChecklistSummary.total} mitigation actions resolved.
                </p>
              </div>
            </div>

            {isFallback && (
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 self-start md:self-auto">
                DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE
              </span>
            )}
          </div>

          {/* Executive Summary */}
          <div className="p-4 rounded-2xl bg-planova-cream-50 dark:bg-planova-dark-surface border border-planova-cream-200 text-xs sm:text-sm text-planova-brown/85 leading-relaxed">
            <strong className="block text-planova-brown font-bold mb-1">
              Executive AI Diagnostic:
            </strong>
            {assessment.summary}
          </div>

          {/* Identified Risk Factors Breakdown */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-planova-rose" />
              <span>Identified Risk Factors & Mitigations</span>
            </h3>

            <div className="space-y-4">
              {assessment.risks.map((risk) => (
                <div
                  key={risk.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    risk.isMitigated
                      ? 'bg-emerald-50/50 border-emerald-300/60 dark:bg-emerald-950/20'
                      : risk.severity === 'high'
                      ? 'bg-rose-50/50 border-rose-300 dark:bg-rose-950/20'
                      : 'bg-amber-50/50 border-amber-300 dark:bg-amber-950/20'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          risk.severity === 'high'
                            ? 'bg-rose-100 text-rose-800'
                            : risk.severity === 'medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {risk.severity} Severity
                      </span>
                      <strong className="text-xs sm:text-sm font-bold text-planova-brown dark:text-planova-cream-100">
                        {risk.title}
                      </strong>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        risk.isMitigated
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-white text-planova-brown border border-planova-cream-300'
                      }`}
                    >
                      {risk.isMitigated ? '✓ Mitigated' : 'Pending Action'}
                    </span>
                  </div>

                  <p className="text-xs text-planova-brown/80 dark:text-planova-dark-muted mb-2">
                    {risk.description}
                  </p>

                  <div className="p-3 rounded-xl bg-white/80 dark:bg-planova-dark-card border border-planova-cream-200 text-xs text-planova-brown space-y-1 mb-3">
                    <div>
                      <strong className="text-planova-rose">Root Cause:</strong> {risk.rootCause}
                    </div>
                    <div>
                      <strong className="text-planova-olive">Mitigation Strategy:</strong> {risk.mitigationAdvice}
                    </div>
                  </div>

                  {/* Actionable Contingency Checkboxes */}
                  <div className="space-y-1.5 pt-2 border-t border-planova-cream-200/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/60 block mb-1">
                      Actionable Contingency Checklist (Click to resolve):
                    </span>
                    {risk.contingencyTasks.map((t) => (
                      <label
                        key={t.id}
                        className="flex items-center gap-2 text-xs text-planova-brown cursor-pointer p-1.5 rounded-lg hover:bg-white/60 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={t.isResolved}
                          onChange={() => handleToggleTask(risk.id, t.id)}
                          className="w-4 h-4 rounded text-planova-rose focus:ring-planova-rose/50"
                        />
                        <span className={t.isResolved ? 'line-through text-planova-brown/50' : 'font-medium'}>
                          {t.task}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
