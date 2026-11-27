import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES_DATA } from '../data/categoriesData';
import { generateEventPlan } from '../services/geminiService';
import { createEvent, addExpense, addTask } from '../services/dataService';
import { GeneratedPlan, PlanovaEvent } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Users,
  IndianRupee,
  Layers,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCw,
  Save,
  CheckSquare,
  Utensils,
  Music,
} from 'lucide-react';

export const AiEventPlannerPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isHi = i18n.language.startsWith('hi');

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form State
  const [selectedMainCategory, setSelectedMainCategory] = useState<string>('wedding');
  const [selectedSubEvent, setSelectedSubEvent] = useState<string>('Wedding Ceremony');
  const [customEventType, setCustomEventType] = useState<string>('');

  const [eventDetails, setEventDetails] = useState({
    name: '',
    date: '',
    duration: '1 Day',
    location: '',
    isIndoor: true,
    guestCount: 250,
    totalBudget: 1000000,
    preferredTheme: 'Royal Rajasthani Heritage',
    decorationPreferences: 'Marigold floral mandap, royal gold accents and warm lighting',
    foodPreferences: 'Traditional North Indian & Rajasthani multi-course banquet',
    specialRequirements: '',
  });

  // Dynamic Specific Questions
  const [extraQuestionAnswer, setExtraQuestionAnswer] = useState('');

  // Generated Plan State
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null);

  // Helper for dynamic question prompt
  const getDynamicQuestion = () => {
    if (selectedMainCategory === 'wedding') {
      return isHi
        ? 'क्या आप संगीत / बारात में लाइव ढोल या डीजे परफॉरमेंस शामिल करना चाहते हैं?'
        : 'Do you plan to include a live Dhol troupe, DJ, or choreographed bridal entry?';
    }
    if (selectedMainCategory === 'college') {
      return isHi
        ? 'क्या आप किसी सेलिब्रिटी कलाकार या बैंड को आमंत्रित करने की योजना बना रहे हैं?'
        : 'Are you planning for celebrity artists, inter-college rock bands, or competitive tracks?';
    }
    if (selectedMainCategory === 'religious') {
      return isHi
        ? 'क्या महाप्रसाद और हवन सामग्री के लिए विशेष व्यवस्था की आवश्यकता है?'
        : 'Will there be traditional Vedic chanting, havan samagri, and community mahaprasad arrangements?';
    }
    return isHi
      ? 'क्या कोई विशेष पारिवारिक या सांस्कृतिक रस्म है जिसे आप प्राथमिकता देना चाहते हैं?'
      : 'Are there any specific cultural rituals or VIP moments you want highlighted?';
  };

  const handleNextStep1 = () => {
    if (selectedMainCategory === 'other' && !customEventType.trim()) {
      setErrorMsg(isHi ? 'कृपया अपना कस्टम इवेंट प्रकार दर्ज करें।' : 'Please enter your custom event type.');
      return;
    }
    setErrorMsg(null);
    setCurrentStep(2);
  };

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsGenerating(true);

    const finalType = selectedMainCategory === 'other' ? customEventType : selectedSubEvent;

    try {
      const plan = await generateEventPlan(
        {
          name: eventDetails.name,
          type: finalType,
          date: eventDetails.date,
          duration: eventDetails.duration,
          location: eventDetails.location,
          isIndoor: eventDetails.isIndoor,
          guestCount: Number(eventDetails.guestCount),
          totalBudget: Number(eventDetails.totalBudget),
          preferredTheme: eventDetails.preferredTheme,
          decorationPreferences: eventDetails.decorationPreferences,
          foodPreferences: eventDetails.foodPreferences,
          specialRequirements: `${eventDetails.specialRequirements} ${extraQuestionAnswer ? `• Note: ${extraQuestionAnswer}` : ''}`,
        },
        i18n.language
      );
      setGeneratedPlan(plan);
      setCurrentStep(3);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'AI Event Generation failed. Check API key configuration.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAndGoToDashboard = async () => {
    if (!user || !generatedPlan) return;
    const finalType = selectedMainCategory === 'other' ? customEventType : selectedSubEvent;

    // 1. Create Event Record
    const newEvent = await createEvent({
      userId: user.uid,
      name: eventDetails.name,
      type: finalType,
      customType: selectedMainCategory === 'other' ? customEventType : undefined,
      date: eventDetails.date,
      duration: eventDetails.duration,
      location: eventDetails.location,
      isIndoor: eventDetails.isIndoor,
      guestCount: Number(eventDetails.guestCount),
      totalBudget: Number(eventDetails.totalBudget),
      preferredTheme: eventDetails.preferredTheme,
      decorationPreferences: eventDetails.decorationPreferences,
      foodPreferences: eventDetails.foodPreferences,
      specialRequirements: eventDetails.specialRequirements,
      status: 'planning',
      progress: 25,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      plan: generatedPlan,
      selectedThemeId: eventDetails.preferredTheme,
    });

    // 2. Automatically populate initial Budget Expenses from AI plan
    if (generatedPlan.estimatedExpenses && Array.isArray(generatedPlan.estimatedExpenses)) {
      for (const exp of generatedPlan.estimatedExpenses) {
        await addExpense({
          eventId: newEvent.id,
          userId: user.uid,
          category: 'decor',
          title: exp.category,
          estimatedCost: exp.amount,
          actualCost: 0,
          isPaid: false,
          date: eventDetails.date,
        });
      }
    }

    // 3. Automatically populate milestone Tasks from AI plan
    if (generatedPlan.importantDeadlines && Array.isArray(generatedPlan.importantDeadlines)) {
      for (const dl of generatedPlan.importantDeadlines) {
        await addTask({
          eventId: newEvent.id,
          userId: user.uid,
          title: dl.milestone,
          category: 'Planning',
          deadline: dl.dueDate || eventDetails.date,
          isCompleted: false,
          priority: 'high',
        });
      }
    }

    navigate('/dashboard');
  };

  const currentCategoryObj = CATEGORIES_DATA.find((c) => c.id === selectedMainCategory);

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Step Navigation Bar */}
        <div className="flex items-center justify-between border-b border-planova-cream-300 dark:border-planova-dark-border pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 rounded-xl bg-planova-rose text-white shadow-rose-glow">
                <Sparkles className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {isHi ? 'एआई इवेंट प्लानर' : 'AI Event Planner'}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-planova-brown/70 dark:text-planova-dark-muted">
              {isHi
                ? 'नोवा एआई के साथ मिनटों में अपने भव्य आयोजन का संपूर्ण बजट, टाइमलाइन और मेन्यू तैयार करें।'
                : 'Synthesize personalized itineraries, itemized budget allocations, and checklists powered by Gemini.'}
            </p>
          </div>

          {/* Stepper Indicator */}
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  currentStep === step
                    ? 'bg-planova-rose text-white shadow-rose-glow ring-2 ring-planova-rose/30'
                    : currentStep > step
                    ? 'bg-planova-olive text-planova-brown-950 font-bold'
                    : 'bg-planova-cream-200 dark:bg-planova-dark-card text-planova-brown/50'
                }`}
              >
                {step}
              </div>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 text-xs font-semibold flex items-start gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: EVENT SELECTION */}
        {currentStep === 1 && (
          <Card variant="default" className="p-6 sm:p-8 dark:bg-planova-dark-card dark:border-planova-dark-border space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-planova-rose">
                Step 1 of 3
              </span>
              <h2 className="text-xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {isHi ? 'आयोजन का प्रकार चुनें' : 'Choose Your Celebration Category'}
              </h2>
              <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                Select from specialized Indian cultural ceremonies or define a bespoke custom concept.
              </p>
            </div>

            {/* Main Categories Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CATEGORIES_DATA.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedMainCategory(cat.id);
                    if (cat.subEvents.length > 0) {
                      setSelectedSubEvent(cat.subEvents[0].en);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    selectedMainCategory === cat.id
                      ? 'border-planova-rose bg-planova-rose/10 ring-2 ring-planova-rose/20'
                      : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface hover:bg-planova-cream-50'
                  }`}
                >
                  <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                    {isHi ? cat.nameHi : cat.name}
                  </span>
                  <span className="text-[10px] text-planova-brown/60 dark:text-planova-dark-muted block mt-0.5">
                    {cat.subEvents.length} types
                  </span>
                </button>
              ))}
            </div>

            {/* Sub-events Searchable / Select Dropdown */}
            {selectedMainCategory !== 'other' && currentCategoryObj && (
              <div className="p-5 rounded-2xl bg-planova-cream-50 dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-dark-text">
                  {isHi ? 'विशिष्ट समारोह चुनें:' : 'Select Specific Ceremony:'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {currentCategoryObj.subEvents.map((sub, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedSubEvent(sub.en)}
                      className={`p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                        selectedSubEvent === sub.en
                          ? 'border-planova-brown bg-planova-brown text-white'
                          : 'border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-100'
                      }`}
                    >
                      <span>{isHi ? sub.hi : sub.en}</span>
                      {selectedSubEvent === sub.en && <CheckCircle2 className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* If OTHER is selected, show custom text input */}
            {selectedMainCategory === 'other' && (
              <div className="p-5 rounded-2xl bg-planova-cream-100 dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-dark-text">
                  {isHi ? 'कस्टम इवेंट का नाम / प्रकार दर्ज करें:' : 'Enter Custom Event Type:'}
                </label>
                <input
                  type="text"
                  required
                  value={customEventType}
                  onChange={(e) => setCustomEventType(e.target.value)}
                  placeholder="e.g. Private Yacht Sunset Party / Art Gallery Vernissage"
                  className="w-full px-4 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs sm:text-sm text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-planova-cream-200 dark:border-planova-dark-border">
              <Button
                variant="primary"
                onClick={handleNextStep1}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {isHi ? 'अगला: विवरण भरें' : 'Next: Event Details'}
              </Button>
            </div>
          </Card>
        )}

        {/* STEP 2: EVENT DETAILS & QUESTIONS */}
        {currentStep === 2 && (
          <form onSubmit={handleGeneratePlan}>
            <Card variant="default" className="p-6 sm:p-8 dark:bg-planova-dark-card dark:border-planova-dark-border space-y-6">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-planova-rose">
                  Step 2 of 3
                </span>
                <h2 className="text-xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                  {isHi ? 'इवेंट की जानकारी और प्राथमिकताएं' : 'Enter Event Details & Preferences'}
                </h2>
                <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                  Provide logistical specifications so NOVA can draft accurate budget allocations and schedules.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Event Title / Celebration Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={eventDetails.name}
                    onChange={(e) => setEventDetails({ ...eventDetails, name: e.target.value })}
                    placeholder="e.g. Radhika & Rohan's Sangeet Gala"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDetails.date}
                    onChange={(e) => setEventDetails({ ...eventDetails, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Location / City *
                  </label>
                  <input
                    type="text"
                    required
                    value={eventDetails.location}
                    onChange={(e) => setEventDetails({ ...eventDetails, location: e.target.value })}
                    placeholder="e.g. Jaipur, Rajasthan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Guest Count *
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="10000"
                    required
                    value={eventDetails.guestCount}
                    onChange={(e) => setEventDetails({ ...eventDetails, guestCount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Total Planned Budget (₹) *
                  </label>
                  <input
                    type="number"
                    min="10000"
                    step="5000"
                    required
                    value={eventDetails.totalBudget}
                    onChange={(e) => setEventDetails({ ...eventDetails, totalBudget: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Venue Type
                  </label>
                  <select
                    value={eventDetails.isIndoor ? 'indoor' : 'outdoor'}
                    onChange={(e) => setEventDetails({ ...eventDetails, isIndoor: e.target.value === 'indoor' })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  >
                    <option value="indoor">Indoor Banquet / Palace Hall</option>
                    <option value="outdoor">Outdoor Lawn / Beach / Courtyard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Duration
                  </label>
                  <select
                    value={eventDetails.duration}
                    onChange={(e) => setEventDetails({ ...eventDetails, duration: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  >
                    <option value="Half Day (4 Hours)">Half Day (4-5 Hours)</option>
                    <option value="Full Day (8 Hours)">Full Day (8 Hours)</option>
                    <option value="Multi-Day (2 Days)">Multi-Day (2 Days)</option>
                    <option value="Multi-Day (3 Days)">Multi-Day (3 Days)</option>
                  </select>
                </div>
              </div>

              {/* Preferences */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Decoration & Ambience Notes
                  </label>
                  <input
                    type="text"
                    value={eventDetails.decorationPreferences}
                    onChange={(e) => setEventDetails({ ...eventDetails, decorationPreferences: e.target.value })}
                    placeholder="e.g. Pastel florals, fairy light canopy, wooden baithaks"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase mb-1">
                    Food & Catering Preferences
                  </label>
                  <input
                    type="text"
                    value={eventDetails.foodPreferences}
                    onChange={(e) => setEventDetails({ ...eventDetails, foodPreferences: e.target.value })}
                    placeholder="e.g. Pure Vegetarian royal banquet with live chaat counter"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>
              </div>

              {/* Dynamic Question Container */}
              <div className="p-4 rounded-2xl bg-planova-pink/15 dark:bg-planova-dark-surface border border-planova-pink/40 space-y-1.5">
                <label className="block text-xs font-bold text-planova-brown dark:text-planova-cream-100">
                  {getDynamicQuestion()}
                </label>
                <input
                  type="text"
                  value={extraQuestionAnswer}
                  onChange={(e) => setExtraQuestionAnswer(e.target.value)}
                  placeholder="Your preference..."
                  className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-planova-cream-200 dark:border-planova-dark-border">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setCurrentStep(1)}
                  leftIcon={<ArrowLeft className="w-4 h-4" />}
                >
                  {isHi ? 'वापस' : 'Back'}
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isGenerating}
                  className="shadow-rose-glow"
                  rightIcon={<Sparkles className="w-4 h-4" />}
                >
                  {isGenerating ? 'Synthesizing with Gemini AI...' : 'Generate Full Event Blueprint'}
                </Button>
              </div>
            </Card>
          </form>
        )}

        {/* STEP 3: GENERATED AI EVENT PLAN */}
        {currentStep === 3 && generatedPlan && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Action Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-planova-rose">
                  Gemini Generated Blueprint
                </span>
                <h3 className="text-xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                  {eventDetails.name}
                </h3>
                <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                  {eventDetails.location} • {eventDetails.guestCount} Guests • Budget: ₹{eventDetails.totalBudget.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentStep(2)}
                  leftIcon={<RotateCw className="w-3.5 h-3.5" />}
                  className="text-xs"
                >
                  Regenerate
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveAndGoToDashboard}
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                  className="text-xs shadow-rose-glow"
                >
                  Save & Go to Dashboard
                </Button>
              </div>
            </div>

            {/* Overview & Concept */}
            <Card variant="cream" className="p-6 border border-planova-cream-300 dark:border-planova-dark-border dark:bg-planova-dark-card">
              <h4 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-planova-rose" />
                <span>Executive Overview & Concept</span>
              </h4>
              <p className="text-xs sm:text-sm text-planova-brown/85 dark:text-planova-dark-text leading-relaxed">
                {generatedPlan.overview}
              </p>
            </Card>

            {/* Grid 1: Timeline & Checklist */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Timeline */}
              <Card variant="default" className="p-6 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card">
                <h4 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-planova-rose" />
                  <span>Day-of Event Timeline</span>
                </h4>
                <div className="space-y-3">
                  {generatedPlan.timeline.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface border border-planova-cream-200 dark:border-planova-dark-border">
                      <span className="text-xs font-mono font-bold text-planova-rose px-2 py-0.5 rounded bg-white dark:bg-planova-dark-card border border-planova-rose/20 shrink-0">
                        {item.time}
                      </span>
                      <div>
                        <strong className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                          {item.activity}
                        </strong>
                        <p className="text-[11px] text-planova-brown/70 dark:text-planova-dark-muted mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Preparation Checklist */}
              <Card variant="default" className="p-6 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card">
                <h4 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-4 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-planova-olive" />
                  <span>Preparation Checklist by Phase</span>
                </h4>
                <div className="space-y-3">
                  {generatedPlan.preparationChecklist.map((phase, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-white dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border">
                      <span className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 block mb-2">
                        {phase.phase}
                      </span>
                      <ul className="space-y-1.5 text-xs text-planova-brown/80 dark:text-planova-dark-muted">
                        {phase.tasks.map((task, tIdx) => (
                          <li key={tIdx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-planova-olive mt-1.5 shrink-0" />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Grid 2: Food & Decor */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Food & Catering Suggestions */}
              <Card variant="default" className="p-6 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card">
                <h4 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-4 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-planova-rose" />
                  <span>Curated Catering Menu</span>
                </h4>
                <div className="space-y-3">
                  {generatedPlan.foodCateringSuggestions.map((cat, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface border border-planova-cream-200 dark:border-planova-dark-border">
                      <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block mb-1">
                        {cat.category}
                      </span>
                      <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                        {cat.items.join(' • ')}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Decoration & Entertainment */}
              <Card variant="default" className="p-6 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card">
                <h4 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 mb-4 flex items-center gap-2">
                  <Music className="w-4 h-4 text-planova-brown" />
                  <span>Decoration & Entertainment Ideas</span>
                </h4>
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-white dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border">
                    <strong className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block mb-1">
                      Decoration Highlights
                    </strong>
                    <ul className="space-y-1 text-xs text-planova-brown/75 dark:text-planova-dark-muted">
                      {generatedPlan.decorationIdeas.map((idea, i) => (
                        <li key={i}>• {idea}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border">
                    <strong className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block mb-1">
                      Entertainment & Guest Engagements
                    </strong>
                    <ul className="space-y-1 text-xs text-planova-brown/75 dark:text-planova-dark-muted">
                      {generatedPlan.entertainmentIdeas.map((ent, i) => (
                        <li key={i}>• {ent}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            </div>

            {/* Estimated Expenses Breakdown */}
            <Card variant="default" className="p-6 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-planova-olive" />
                  <span>AI Estimated Budget Breakdown</span>
                </h4>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-planova-cream-200 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text">
                  Total: ₹{generatedPlan.totalEstimatedBudget.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {generatedPlan.estimatedExpenses.map((exp, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface border border-planova-cream-200 dark:border-planova-dark-border flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-planova-brown dark:text-planova-dark-text block">
                        {exp.category}
                      </span>
                      <span className="text-[10px] text-planova-brown/60 dark:text-planova-dark-muted">
                        ~{exp.percentage}% allocation
                      </span>
                    </div>
                    <span className="text-xs font-bold text-planova-rose font-mono">
                      ₹{exp.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Final Action Bar */}
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="primary"
                size="lg"
                onClick={handleSaveAndGoToDashboard}
                leftIcon={<Save className="w-4 h-4" />}
                className="shadow-rose-glow"
              >
                Save Event to My Dashboard
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
