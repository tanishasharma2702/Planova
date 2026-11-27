import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Palette,
  Sparkles,
  Box,
  IndianRupee,
  ShoppingBag,
  Flower2,
  Lightbulb,
  Layers,
  CheckCircle2,
  AlertCircle,
  Copy,
  Printer,
  ChevronRight,
  Save,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { generateDecorConcept } from '../services/geminiService';
import { getDecorConceptByEvent, saveDecorConcept, getEventsByUser } from '../services/dataService';
import { DecorConcept, PlanovaEvent } from '../types';
import { DEMO_DECOR_CONCEPT, DEMO_EVENT_ID } from '../data/demoData';

export const AiDecorationStudioPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isHi = i18n.language.startsWith('hi');

  const [userEvents, setUserEvents] = useState<PlanovaEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [eventType, setEventType] = useState('Wedding');
  const [themeStyle, setThemeStyle] = useState('Royal Mughal');
  const [colorPalette, setColorPalette] = useState('Warm Gold & Maroon');
  const [venueType, setVenueType] = useState('Heritage Palace Courtyard');
  const [decorBudget, setDecorBudget] = useState<number>(380000);

  const [concept, setConcept] = useState<DecorConcept | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((events) => {
        setUserEvents(events);
        const activeId = events[0]?.id || DEMO_EVENT_ID;
        setSelectedEventId(activeId);
        getDecorConceptByEvent(activeId).then((existing) => {
          if (existing) {
            setConcept(existing);
          } else if (isDemoMode || activeId === DEMO_EVENT_ID) {
            setConcept(DEMO_DECOR_CONCEPT);
          }
        });
      });
    }
  }, [user, isDemoMode]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setSaveSuccess(false);
    try {
      const res = await generateDecorConcept(
        {
          eventType,
          themeStyle,
          colorPalette,
          venueType,
          budget: Number(decorBudget) || 300000,
        },
        isHi ? 'hi' : 'en'
      );
      setConcept(res.concept);
      setIsFallback(res.isFallback);
    } catch (err) {
      console.error(err);
      setConcept(DEMO_DECOR_CONCEPT);
      setIsFallback(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveConcept = async () => {
    if (!concept) return;
    await saveDecorConcept({ ...concept, eventId: selectedEventId });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const handleCopyToClipboard = () => {
    if (!concept) return;
    const summary = `PLANOVA DECORATION CONCEPT: ${concept.themeTitle}\n${concept.narrative}\n\nSTAGE DESIGN:\n${concept.stageMandapDesign}\n\nENTRANCE:\n${concept.entranceDesign}\n\nLIGHTING:\n${concept.lightingArrangement}\n\nESTIMATED COST: ₹${concept.totalEstimatedCost}`;
    navigator.clipboard.writeText(summary);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-planova-cream-200 via-planova-pink/30 to-planova-cream-100 border border-planova-rose/30 shadow-warm-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-planova-rose/15 text-planova-rose text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isHi ? 'एआई डेकोरेशन आर्किटेक्ट' : 'AI Decoration Studio'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
            {isHi ? 'मंडप, स्टेज व लाइटिंग डिज़ाइन' : 'Spatial Theme & Decor Studio'}
          </h1>
          <p className="text-xs sm:text-sm text-planova-brown/80 dark:text-planova-dark-muted max-w-2xl leading-relaxed">
            {isHi
              ? 'स्थान, फूलों, लाइटिंग और बजट के अनुसार शाही मंडप और सजावट का समग्र डिज़ाइन प्राप्त करें।'
              : 'Architect stunning mandaps, entrance floral arches, fabric draperies, and itemized procurement lists customized to your celebration budget.'}
          </p>
        </div>

        {/* 3D Theme Studio Link */}
        <Button
          variant="outline"
          size="lg"
          onClick={() => navigate('/studio')}
          className="border-planova-rose text-planova-brown hover:bg-planova-rose hover:text-white transition-all shadow-warm-sm shrink-0"
          leftIcon={<Box className="w-5 h-5 text-planova-rose" />}
        >
          {isHi ? '3D स्टूडियो में देखें' : 'Launch 3D Spatial Studio'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Parameter Form */}
        <div className="lg:col-span-5 space-y-6">
          <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border space-y-4">
            <h2 className="text-base font-bold text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
              <Palette className="w-4 h-4 text-planova-rose" />
              <span>{isHi ? 'डेकोर पैरामीटर्स सेट करें' : 'Design Specifications'}</span>
            </h2>

            {/* Event Selector */}
            {userEvents.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                  {isHi ? 'संबद्ध आयोजन' : 'Linked Event'}
                </label>
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
                >
                  {userEvents.map((evt) => (
                    <option key={evt.id} value={evt.id}>
                      {evt.name} ({evt.date})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Event Type */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'इवेंट का प्रकार' : 'Event Type'}
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
              >
                <option value="Wedding">Royal Wedding / Vivah</option>
                <option value="Sangeet">Sangeet & Sufi Night</option>
                <option value="Haldi">Vibrant Haldi & Mehendi</option>
                <option value="Reception">Grand Wedding Reception</option>
                <option value="Birthday">Milestone Birthday Gala</option>
                <option value="Anniversary">Silver / Golden Jubilee</option>
                <option value="Puja">Vedic Puja & Religious Ceremony</option>
                <option value="Corporate">Executive Annual Gala</option>
              </select>
            </div>

            {/* Theme Style */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'थीम शैली' : 'Aesthetic Style'}
              </label>
              <select
                value={themeStyle}
                onChange={(e) => setThemeStyle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
              >
                <option value="Royal Mughal">Royal Mughal Heritage (Marigold & Amber)</option>
                <option value="Floral Extravaganza">Blushing Floral Wonderland (Mogra & Roses)</option>
                <option value="Minimalist Ivory">Contemporary Ivory & Champagne Gold</option>
                <option value="Bollywood Glam">Bollywood Sangeet Glam (Neon & Mirrorwork)</option>
                <option value="Vintage Rustic">Vintage Rajputana Courtyard</option>
                <option value="Crystal Gala">Crystal Chandelier Grand Ballroom</option>
              </select>
            </div>

            {/* Color Palette */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'रंग पैलेट' : 'Color Palette Preference'}
              </label>
              <select
                value={colorPalette}
                onChange={(e) => setColorPalette(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
              >
                <option value="Warm Gold & Maroon">Warm Gold, Saffron & Royal Maroon</option>
                <option value="Pastel Peach & Mint">Pastel Peach, Rose Pink & Soft Mint</option>
                <option value="Ivory & Rose Gold">Classic Ivory, Cream & Rose Gold</option>
                <option value="Marigold & Emerald">Vibrant Marigold, Saffron & Emerald</option>
                <option value="Royal Blue & Silver">Imperial Royal Blue, Indigo & Silver</option>
              </select>
            </div>

            {/* Venue Type */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'वेन्यू का प्रकार' : 'Venue Environment'}
              </label>
              <select
                value={venueType}
                onChange={(e) => setVenueType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
              >
                <option value="Heritage Palace Courtyard">Heritage Palace Open Courtyard</option>
                <option value="Indoor Palace Ballroom">Indoor Luxury Palace Ballroom</option>
                <option value="Garden Lawn">Expansive Garden Lawn (Outdoor)</option>
                <option value="Poolside Terrace">Poolside Lotus Deck</option>
                <option value="Banquet Hall">Air-Conditioned Hotel Banquet</option>
              </select>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'डेकोरेशन बजट (₹)' : 'Decor Budget Allocation (₹)'}
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-planova-brown/50 absolute left-3 top-2.5" />
                <input
                  type="number"
                  min={50000}
                  step={10000}
                  value={decorBudget}
                  onChange={(e) => setDecorBudget(Number(e.target.value))}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown font-mono font-bold focus:ring-2 focus:ring-planova-rose"
                />
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={handleGenerate}
              isLoading={isGenerating}
              className="w-full justify-center shadow-rose-glow text-xs font-bold"
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              {isHi ? 'नया डेकोर कॉन्सेप्ट जनरेट करें' : 'Generate AI Decor Concept'}
            </Button>
          </Card>
        </div>

        {/* Right Column: Concept Output */}
        <div className="lg:col-span-7 space-y-6">
          {concept ? (
            <div className="space-y-6 animate-fade-in">
              {/* Concept Title & Actions Bar */}
              <div className="p-6 rounded-3xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                      {concept.themeTitle}
                    </h2>
                    <span className="text-xs text-planova-rose font-semibold uppercase tracking-wider">
                      {themeStyle} • {venueType}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyToClipboard}
                      className="p-2 rounded-xl border border-planova-cream-300 hover:bg-planova-cream-100 text-planova-brown text-xs flex items-center gap-1.5 transition-colors"
                      title="Copy Summary"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copySuccess ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={handlePrint}
                      className="p-2 rounded-xl border border-planova-cream-300 hover:bg-planova-cream-100 text-planova-brown text-xs flex items-center gap-1.5 transition-colors"
                      title="Print Concept"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                    <button
                      onClick={handleSaveConcept}
                      className="px-3 py-2 rounded-xl bg-planova-rose text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:bg-planova-rose/90 transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{saveSuccess ? 'Saved!' : 'Save Concept'}</span>
                    </button>
                  </div>
                </div>

                {isFallback && (
                  <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE</span>
                  </div>
                )}

                {/* Narrative */}
                <p className="text-xs sm:text-sm text-planova-brown/85 dark:text-planova-dark-text leading-relaxed italic bg-planova-cream-50 dark:bg-planova-dark-surface p-4 rounded-2xl border border-planova-cream-200">
                  “{concept.narrative}”
                </p>

                {/* 5-Color Moodboard Swatches */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/70 block mb-2">
                    Color Moodboard Palette
                  </span>
                  <div className="flex rounded-2xl overflow-hidden border border-planova-cream-300 shadow-sm h-10">
                    {concept.colorPalette.map((hex, idx) => (
                      <div
                        key={idx}
                        style={{ backgroundColor: hex }}
                        className="flex-1 flex items-center justify-center text-[10px] font-mono font-bold text-white shadow-xs group relative cursor-pointer"
                        title={hex}
                      >
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 px-1 py-0.5 rounded text-[9px]">
                          {hex}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Design Breakdown Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Mandap / Stage */}
                <Card variant="default" className="p-5 dark:bg-planova-dark-card border border-planova-cream-300">
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                      Stage & Mandap Architecture
                    </h3>
                  </div>
                  <p className="text-xs text-planova-brown/80 dark:text-planova-dark-muted leading-relaxed">
                    {concept.stageMandapDesign}
                  </p>
                </Card>

                {/* Entrance Arch */}
                <Card variant="default" className="p-5 dark:bg-planova-dark-card border border-planova-cream-300">
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Flower2 className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                      Entrance & Pathway Installation
                    </h3>
                  </div>
                  <p className="text-xs text-planova-brown/80 dark:text-planova-dark-muted leading-relaxed">
                    {concept.entranceDesign}
                  </p>
                </Card>

                {/* Lighting Arrangement */}
                <Card variant="default" className="p-5 dark:bg-planova-dark-card border border-planova-cream-300">
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-7 h-7 rounded-lg bg-yellow-100 text-yellow-700 flex items-center justify-center">
                      <Lightbulb className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                      Illumination & Atmosphere
                    </h3>
                  </div>
                  <p className="text-xs text-planova-brown/80 dark:text-planova-dark-muted leading-relaxed">
                    {concept.lightingArrangement}
                  </p>
                </Card>

                {/* Flowers & Fabrics */}
                <Card variant="default" className="p-5 dark:bg-planova-dark-card border border-planova-cream-300">
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Flower2 className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                      Florals & Textile Drapes
                    </h3>
                  </div>
                  <div className="space-y-2 text-xs text-planova-brown/80 dark:text-planova-dark-muted">
                    <div>
                      <strong className="text-planova-brown block">Flowers:</strong>
                      <span>{concept.recommendedFlowers.join(', ')}</span>
                    </div>
                    <div>
                      <strong className="text-planova-brown block">Draperies:</strong>
                      <span>{concept.fabricRecommendations.join(', ')}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Itemized Procurement & Shopping List */}
              <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-planova-rose" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                      Itemized Shopping & Rental Breakdown
                    </h3>
                  </div>
                  <Badge variant="olive" size="sm">
                    {concept.shoppingList.length} Items Listed
                  </Badge>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-planova-brown dark:text-planova-dark-text">
                    <thead className="bg-planova-cream-100 dark:bg-planova-dark-surface uppercase tracking-wider text-[10px] text-planova-brown/70">
                      <tr>
                        <th className="py-2.5 px-3 rounded-l-lg">Item Name</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Est. Quantity</th>
                        <th className="py-2.5 px-3">Vendor Type</th>
                        <th className="py-2.5 px-3 rounded-r-lg text-right">Approx Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-planova-cream-200 dark:divide-planova-dark-border">
                      {concept.shoppingList.map((item) => (
                        <tr key={item.id} className="hover:bg-planova-cream-50/50">
                          <td className="py-2.5 px-3 font-semibold">{item.name}</td>
                          <td className="py-2.5 px-3 capitalize text-planova-brown/70">{item.category}</td>
                          <td className="py-2.5 px-3 font-mono">{item.quantity}</td>
                          <td className="py-2.5 px-3 text-planova-brown/70">{item.vendorType}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-planova-rose">
                            ₹{item.estimatedCost.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-planova-cream-300 font-bold">
                        <td colSpan={4} className="py-3 px-3 text-right uppercase text-[11px]">
                          Grand Total Procurement:
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-sm text-planova-rose">
                          ₹{concept.totalEstimatedCost.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Budget Comparison Alert */}
                <div
                  className={`mt-4 p-3.5 rounded-2xl text-xs flex items-center justify-between border ${
                    concept.budgetComparison.status === 'within_budget'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>
                      Allocated Budget: ₹{concept.budgetComparison.allocatedBudget.toLocaleString('en-IN')} | Difference: ₹{Math.abs(concept.budgetComparison.difference).toLocaleString('en-IN')} {concept.budgetComparison.difference >= 0 ? 'Surplus' : 'Deficit'}
                    </span>
                  </div>
                  <span className="font-bold uppercase text-[10px] tracking-wider px-2 py-0.5 rounded-full bg-white/80">
                    {concept.budgetComparison.status === 'within_budget' ? 'Within Budget' : 'Adjust Required'}
                  </span>
                </div>
              </Card>
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 space-y-3">
              <Palette className="w-10 h-10 text-planova-rose/40 mx-auto" />
              <h3 className="text-base font-bold text-planova-brown">No Concept Generated Yet</h3>
              <p className="text-xs text-planova-brown/70 max-w-sm mx-auto">
                Configure your event parameters on the left and click "Generate AI Decor Concept" to receive a tailored decor specification.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
