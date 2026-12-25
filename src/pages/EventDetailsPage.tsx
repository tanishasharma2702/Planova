import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  PieChart,
  Users,
  CheckSquare,
  Clock,
  Briefcase,
  FileText,
  Sparkles,
  Download,
  Box,
  Mail,
  Calendar,
  Layers,
  Share2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getEventById,
  getExpensesByEvent,
  getGuestsByEvent,
  getTasksByEvent,
  getVendorsByEvent,
  getTimelineByEvent,
  getDocumentsByEvent,
} from '../services/dataService';
import {
  PlanovaEvent,
  ExpenseItem,
  GuestItem,
  TaskItem,
  VendorItem,
  TimelineActivity,
  EventDocument,
} from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

// Sub-tabs
import { EventCountdownBanner } from '../features/eventDetails/EventCountdownBanner';
import { EventBudgetTab } from '../features/eventDetails/EventBudgetTab';
import { EventGuestsTab } from '../features/eventDetails/EventGuestsTab';
import { EventTasksTab } from '../features/eventDetails/EventTasksTab';
import { EventTimelineTab } from '../features/eventDetails/EventTimelineTab';
import { EventVendorsTab } from '../features/eventDetails/EventVendorsTab';
import { EventDocumentsTab } from '../features/eventDetails/EventDocumentsTab';
import { EventInsightsTab } from '../features/eventDetails/EventInsightsTab';
import { EventReportsTab } from '../features/eventDetails/EventReportsTab';

type TabType =
  | 'overview'
  | 'budget'
  | 'guests'
  | 'tasks'
  | 'timeline'
  | 'vendors'
  | 'documents'
  | 'insights'
  | 'reports';

export const EventDetailsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const initialTab = (searchParams.get('tab') as TabType) || 'overview';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  const [event, setEvent] = useState<PlanovaEvent | null>(null);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [timeline, setTimeline] = useState<TimelineActivity[]>([]);
  const [documents, setDocuments] = useState<EventDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAllData = async () => {
    if (!eventId || !user) return;
    try {
      const [ev, exp, gst, tsk, vnd, tml, docs] = await Promise.all([
        getEventById(eventId, user.uid),
        getExpensesByEvent(eventId, user.uid),
        getGuestsByEvent(eventId, user.uid),
        getTasksByEvent(eventId, user.uid),
        getVendorsByEvent(eventId, user.uid),
        getTimelineByEvent(eventId, user.uid),
        getDocumentsByEvent(eventId, user.uid),
      ]);
      setEvent(ev);
      setExpenses(exp);
      setGuests(gst);
      setTasks(tsk);
      setVendors(vnd);
      setTimeline(tml);
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load event data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [eventId, user]);

  useEffect(() => {
    const tabParam = searchParams.get('tab') as TabType;
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-planova-rose/30 border-t-planova-rose rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-planova-brown/70 dark:text-planova-dark-muted">
          {isHi ? 'इवेंट कार्यक्षेत्र लोड हो रहा है...' : 'Loading Event Workspace...'}
        </p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Card className="p-8">
          <h2 className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100 mb-2">
            {isHi ? 'इवेंट नहीं मिला' : 'Event Not Found'}
          </h2>
          <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted mb-6">
            {isHi ? 'यह इवेंट हटा दिया गया है या आपके पास अनुमति नहीं है।' : 'This event does not exist or you do not have permission to access it.'}
          </p>
          <Button variant="primary" onClick={() => navigate('/dashboard')} className="w-full text-xs">
            {isHi ? 'डैशबोर्ड पर वापस जाएं' : 'Back to Dashboard'}
          </Button>
        </Card>
      </div>
    );
  }

  const tabsConfig: { id: TabType; labelEn: string; labelHi: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', labelEn: 'Overview', labelHi: 'अवलोकन', icon: Layers },
    { id: 'budget', labelEn: 'Smart Budget', labelHi: 'स्मार्ट बजट', icon: PieChart, badge: expenses.length },
    { id: 'guests', labelEn: 'Guests & RSVP', labelHi: 'मेहमान व RSVP', icon: Users, badge: guests.length },
    { id: 'tasks', labelEn: 'Tasks & Checklist', labelHi: 'चेकलिस्ट', icon: CheckSquare, badge: tasks.filter(t => !t.isCompleted).length },
    { id: 'timeline', labelEn: 'Schedule & Timeline', labelHi: 'शेड्यूल', icon: Clock, badge: timeline.length },
    { id: 'vendors', labelEn: 'Vendors', labelHi: 'वेंडर आयोजक', icon: Briefcase, badge: vendors.length },
    { id: 'documents', labelEn: 'Files & Contracts', labelHi: 'दस्तावेज़', icon: FileText, badge: documents.length },
    { id: 'insights', labelEn: 'AI Insights', labelHi: 'एआई ऑडिट', icon: Sparkles },
    { id: 'reports', labelEn: 'Export PDF', labelHi: 'रिपोर्ट्स', icon: Download },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Navigation Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="text-xs font-semibold flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isHi ? 'डैशबोर्ड' : 'Dashboard'}</span>
          </Button>

          <span className="text-xs text-planova-brown/40 dark:text-planova-dark-muted hidden sm:inline">/</span>

          <span className="text-xs font-bold text-planova-brown/70 dark:text-planova-cream-200 hidden sm:inline truncate max-w-xs">
            {event.name}
          </span>
        </div>

        {/* Quick Hub Actions */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <Link to={`/rsvp/${event.id}`} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="text-xs flex items-center gap-1.5 shrink-0">
              <Share2 className="w-3.5 h-3.5 text-planova-rose" />
              <span>{isHi ? 'RSVP लिंक' : 'RSVP Link'}</span>
            </Button>
          </Link>

          <Link to={`/studio?eventId=${event.id}`}>
            <Button variant="outline" size="sm" className="text-xs flex items-center gap-1.5 shrink-0">
              <Box className="w-3.5 h-3.5 text-planova-rose" />
              <span>{isHi ? '3D स्टूडियो' : '3D Studio'}</span>
            </Button>
          </Link>

          <Link to={`/invitations?eventId=${event.id}`}>
            <Button variant="outline" size="sm" className="text-xs flex items-center gap-1.5 shrink-0">
              <Mail className="w-3.5 h-3.5 text-planova-rose" />
              <span>{isHi ? 'डिजिटल निमंत्रण' : 'Invitations'}</span>
            </Button>
          </Link>

          <Link to="/nova">
            <Button variant="primary" size="sm" className="text-xs flex items-center gap-1.5 shrink-0 shadow-warm-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NOVA AI</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Feature 5: Live Countdown Banner */}
      <EventCountdownBanner event={event} />

      {/* Primary Tab Navigation */}
      <div className="border-b border-planova-cream-300 dark:border-planova-dark-border overflow-x-auto">
        <nav className="flex space-x-2 sm:space-x-4 min-w-max pb-1">
          {tabsConfig.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  isActive
                    ? 'bg-planova-rose text-white shadow-warm-xs'
                    : 'text-planova-brown/80 dark:text-planova-cream-200 hover:bg-planova-cream-200 dark:hover:bg-planova-dark-card'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{isHi ? tab.labelHi : tab.labelEn}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Panels */}
      <div>
        {/* Tab 1: Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card
                className="p-5 border border-planova-cream-300 dark:border-planova-dark-border cursor-pointer hover:border-planova-rose/50 transition-colors"
                onClick={() => handleTabChange('budget')}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted">
                    {isHi ? 'बजट उपयोग' : 'Budget Utilization'}
                  </span>
                  <PieChart className="w-4 h-4 text-planova-rose" />
                </div>
                <div className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
                  {event.totalBudget ? Math.round((expenses.reduce((s, x) => s + (x.actualCost || x.estimatedCost || 0), 0) / event.totalBudget) * 100) : 0}%
                </div>
                <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted mt-1 block">
                  {expenses.length} {isHi ? 'खर्च प्रविष्टियाँ' : 'recorded expenses'}
                </span>
              </Card>

              <Card
                className="p-5 border border-planova-cream-300 dark:border-planova-dark-border cursor-pointer hover:border-planova-rose/50 transition-colors"
                onClick={() => handleTabChange('guests')}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted">
                    {isHi ? 'स्वीकृत RSVP' : 'Confirmed Guests'}
                  </span>
                  <Users className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-2xl font-bold font-display text-green-700 dark:text-green-300">
                  {guests.filter((g) => g.rsvpStatus === 'Accepted' || g.rsvpStatus === 'Attending').reduce((s, g) => s + 1 + (g.plusOnes || 0), 0)}
                </div>
                <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted mt-1 block">
                  {isHi ? `कुल ${guests.length} में से` : `out of ${guests.length} invited`}
                </span>
              </Card>

              <Card
                className="p-5 border border-planova-cream-300 dark:border-planova-dark-border cursor-pointer hover:border-planova-rose/50 transition-colors"
                onClick={() => handleTabChange('tasks')}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted">
                    {isHi ? 'कार्य पूर्णता' : 'Tasks Completed'}
                  </span>
                  <CheckSquare className="w-4 h-4 text-planova-olive" />
                </div>
                <div className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
                  {tasks.filter((t) => t.isCompleted || t.status === 'Completed').length} / {tasks.length}
                </div>
                <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted mt-1 block">
                  {tasks.length > 0 ? `${Math.round((tasks.filter(t => t.isCompleted).length / tasks.length) * 100)}% complete` : '0%'}
                </span>
              </Card>

              <Card
                className="p-5 border border-planova-cream-300 dark:border-planova-dark-border cursor-pointer hover:border-planova-rose/50 transition-colors"
                onClick={() => handleTabChange('timeline')}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted">
                    {isHi ? 'शेड्यूल गतिविधियां' : 'Itinerary Items'}
                  </span>
                  <Clock className="w-4 h-4 text-planova-rose" />
                </div>
                <div className="text-2xl font-bold font-display text-planova-brown dark:text-planova-cream-100">
                  {timeline.length}
                </div>
                <span className="text-[11px] text-planova-brown/60 dark:text-planova-dark-muted mt-1 block">
                  {isHi ? 'समय-सारणी कार्यक्रम' : 'scheduled milestones'}
                </span>
              </Card>
            </div>

            {/* AI Insights Banner Teaser */}
            <Card
              className="p-6 bg-gradient-to-r from-planova-cream-100 via-white to-planova-pink/20 dark:from-planova-dark-card dark:to-planova-dark-bg border border-planova-pink/50 cursor-pointer shadow-warm-xs"
              onClick={() => handleTabChange('insights')}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-planova-rose/15 text-planova-rose flex items-center justify-center shrink-0">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100">
                      {isHi ? 'NOVA AI इवेंट स्वास्थ्य व जोखिम विश्लेषण' : 'NOVA AI Event Health & Bottleneck Audit'}
                    </h4>
                    <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                      {isHi
                        ? 'अपने खर्चों, लंबित कार्यों और वेंडर सौदों का विश्लेषण देखने के लिए यहाँ क्लिक करें।'
                        : 'Audit budget risks, overdue milestones, RSVP capacity, and schedule overlap conflicts.'}
                    </p>
                  </div>
                </div>

                <Button variant="primary" size="sm" className="text-xs font-bold shrink-0">
                  {isHi ? 'एआई ऑडिट देखें →' : 'View AI Audit →'}
                </Button>
              </div>
            </Card>

            {/* Sub-tabs shortcuts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100">
                    {isHi ? 'सार्वजनिक RSVP लिंक' : 'Shareable RSVP Portal'}
                  </h4>
                  <Link to={`/rsvp/${event.id}`} target="_blank" rel="noopener noreferrer">
                    <span className="text-xs text-planova-rose hover:underline font-semibold">
                      {isHi ? 'पेज खोलें ↗' : 'Open Page ↗'}
                    </span>
                  </Link>
                </div>
                <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted mb-3">
                  {isHi
                    ? 'मेहमान सीधे इस लिंक से अपनी उपस्थिति दर्ज कर सकते हैं।'
                    : 'Guests can confirm attendance, plus-ones and dietary preferences online.'}
                </p>
                <div className="p-2.5 rounded-xl bg-planova-cream-100/60 dark:bg-planova-dark-bg border border-planova-cream-300 dark:border-planova-dark-border text-xs font-mono select-all truncate text-planova-brown">
                  {window.location.origin}/rsvp/{event.id}
                </div>
              </Card>

              <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100">
                    {isHi ? 'प्रिंट-रेडी पीडीएफ रिपोर्ट' : 'Printable Event Dossier'}
                  </h4>
                  <button onClick={() => handleTabChange('reports')} className="text-xs text-planova-rose hover:underline font-semibold">
                    {isHi ? 'डाउनलोड करें' : 'Download'}
                  </button>
                </div>
                <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted mb-3">
                  {isHi
                    ? 'अपने संपूर्ण इवेंट का विवरण, बजट, मेहमान और शेड्यूल एक रिपोर्ट में संकलित करें।'
                    : 'Download a beautifully formatted PDF summarizing all records and schedules.'}
                </p>
                <Button variant="outline" size="sm" onClick={() => handleTabChange('reports')} className="text-xs w-full">
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  <span>{isHi ? 'रिपोर्ट सेंटर पर जाएं' : 'Go to Report Center'}</span>
                </Button>
              </Card>
            </div>
          </div>
        )}

        {/* Tab 2: Smart Budget Tab */}
        {activeTab === 'budget' && (
          <EventBudgetTab event={event} expenses={expenses} onRefresh={loadAllData} />
        )}

        {/* Tab 3: Guests & RSVP Tab */}
        {activeTab === 'guests' && (
          <EventGuestsTab event={event} guests={guests} onRefresh={loadAllData} />
        )}

        {/* Tab 4: Tasks & Checklist Tab */}
        {activeTab === 'tasks' && (
          <EventTasksTab event={event} tasks={tasks} onRefresh={loadAllData} />
        )}

        {/* Tab 5: Schedule & Timeline Tab */}
        {activeTab === 'timeline' && (
          <EventTimelineTab event={event} timeline={timeline} onRefresh={loadAllData} />
        )}

        {/* Tab 6: Vendors Tab */}
        {activeTab === 'vendors' && (
          <EventVendorsTab event={event} vendors={vendors} onRefresh={loadAllData} />
        )}

        {/* Tab 7: Documents Tab */}
        {activeTab === 'documents' && (
          <EventDocumentsTab event={event} documents={documents} onRefresh={loadAllData} />
        )}

        {/* Tab 8: AI Insights Tab */}
        {activeTab === 'insights' && (
          <EventInsightsTab
            event={event}
            expenses={expenses}
            guests={guests}
            tasks={tasks}
            timeline={timeline}
          />
        )}

        {/* Tab 9: Reports Tab */}
        {activeTab === 'reports' && (
          <EventReportsTab
            event={event}
            expenses={expenses}
            guests={guests}
            tasks={tasks}
            timeline={timeline}
            vendors={vendors}
          />
        )}
      </div>
    </div>
  );
};

export default EventDetailsPage;
